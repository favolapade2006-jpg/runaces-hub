import { BOARDS, I2C_DEVICES, formatHexAddr } from './data';

/* -------------------------------------------------------------------------- */
/*  Pin & Voltage Rule Engine                                                 */
/* -------------------------------------------------------------------------- */

export function getDividerAdvice(sourceV, targetMaxV = 3.3) {
  if (sourceV <= targetMaxV) return null;
  if (Math.abs(sourceV - 5) < 0.2 && Math.abs(targetMaxV - 3.3) < 0.2) {
    return 'Use a resistor divider (e.g. R1 = 1.8 kΩ from 5 V signal, R2 = 3.3 kΩ to GND → 3.24 V) or a logic level shifter.';
  }
  const ratio = (targetMaxV * 0.95) / sourceV;
  const r2 = 3.3;
  const r1 = Number(((r2 * (1 - ratio)) / ratio).toFixed(1));
  return `Step down ${sourceV} V below ${targetMaxV} V before connecting (e.g. R1 ≈ ${r1} kΩ, R2 = ${r2} kΩ divider or dedicated level shifter).`;
}

export function analyzeWiring(boardId, wires, toggleState = {}) {
  const board = BOARDS[boardId];
  if (!board) return { issues: [], totalMa: 0, criticalCount: 0, warningCount: 0, okCount: 0 };

  const pinLookup = Object.fromEntries(board.pins.map((p) => [p.id, p]));
  const issues = [];
  const pinUsage = {};
  let totalMa = 0;

  const pushIssue = (severity, wireLabel, pinId, title, detail, fix = '') => {
    issues.push({
      id: `${severity}-${pinId}-${issues.length}`,
      severity, // 'critical' | 'warning' | 'info'
      wireLabel,
      pinId,
      title,
      detail,
      fix,
    });
  };

  for (const wire of wires) {
    const label = wire.label?.trim() || 'Unnamed signal';
    const pin = pinLookup[wire.pinId];
    if (!pin) continue;

    if (!pinUsage[pin.id]) pinUsage[pin.id] = [];
    pinUsage[pin.id].push({ ...wire, label });

    const loadMa = Math.max(0, Number(wire.currentMa) || 0);
    if (wire.role === 'output' || wire.role === 'pwm' || wire.role === 'dac') {
      totalMa += loadMa;
    }

    // 1. Internal SPI flash pins (ESP32 GPIO 6-11)
    if (pin.flashPin) {
      pushIssue(
        'critical',
        label,
        pin.id,
        'Connected to Internal SPI Flash',
        `${pin.id} is hard-wired to the ESP32 flash chip. Connecting anything here crashes boot or corrupts firmware.`,
        'Move this wire to a safe GPIO (e.g. GPIO 16–19, 21–23, 25–27, 32, or 33).'
      );
      continue;
    }

    // 2. Output / PWM / DAC on input-only pins (ESP32 34-39)
    if (pin.inputOnly && (wire.role === 'output' || wire.role === 'pwm' || wire.role === 'dac' || wire.role === 'i2c')) {
      pushIssue(
        'critical',
        label,
        pin.id,
        'Input-Only Pin Cannot Drive Outputs',
        `${pin.id} has no output driver or internal pull-up resistor.`,
        'Use it strictly as an input / ADC1 sensor pin, or move to GPIO 16–19, 21–23, 25–27, 32, or 33.'
      );
    }

    // 3. Signal Voltage Hazards
    const sigV = wire.voltage === 'gt5' ? 9 : Number(wire.voltage) || 3.3;
    const isInputLike =
      wire.role === 'input' ||
      wire.role === 'adc' ||
      wire.role === 'i2c' ||
      wire.role === 'uart' ||
      wire.role === 'spi';

    if (sigV > 5 && board.logicVoltage <= 5) {
      pushIssue(
        'critical',
        label,
        pin.id,
        'Over-Voltage (> 5 V) Will Destroy GPIO',
        `A signal above 5 V exceeds the maximum rating on every pin of ${board.shortName}.`,
        getDividerAdvice(sigV, board.logicVoltage)
      );
    } else if (sigV > board.logicVoltage && isInputLike) {
      if (wire.role === 'adc') {
        pushIssue(
          'critical',
          label,
          pin.id,
          `ADC Over-Voltage (${sigV} V into ${board.logicVoltage} V ADC)`,
          `Even 5 V-tolerant digital pins on ${board.shortName} cannot measure above ${board.logicVoltage} V on ADC inputs (and analog pins are 3.3 V max).`,
          getDividerAdvice(sigV, board.logicVoltage)
        );
      } else if (!pin.fiveVoltTolerant) {
        pushIssue(
          'critical',
          label,
          pin.id,
          `5 V Hazard on Non-Tolerant Pin (${pin.id})`,
          `${board.shortName} ${pin.id} is rated for ${board.logicVoltage} V logic only. Feeding ${sigV} V directly (such as a classic HC-SR04 ECHO pulse) can damage the pin or chip.`,
          getDividerAdvice(sigV, board.logicVoltage)
        );
      } else if (pin.fiveVoltTolerant && board.logicVoltage === 3.3) {
        pushIssue(
          'info',
          label,
          pin.id,
          `5 V Signal on FT Pin (${pin.id}) — Verify Input Mode`,
          `${pin.id} is marked 5 V tolerant (FT) on STM32F103C8T6 in digital input mode. Avoid analog/internal pull-up conflicts.`,
          'If using I2C or SPI with mixed rails, confirm pull-ups do not back-power 3.3 V-only devices.'
        );
      }
    }

    // 4. 5 V Board driving 3.3 V-only module (like MFRC522 / bare sensors)
    if (board.logicVoltage === 5 && sigV <= 3.3 && (wire.role === 'output' || wire.role === 'pwm' || wire.role === 'spi' || wire.role === 'uart')) {
      pushIssue(
        'warning',
        label,
        pin.id,
        '5 V Output Driving a 3.3 V Device',
        `${board.shortName} outputs 5 V logic. If the target module is 3.3 V-only (e.g. MFRC522 inputs rated ~I/O supply + 0.5 V), direct TX/MOSI/SCK/CS lines exceed spec.`,
        'Add a 5 V → 3.3 V level shifter or resistor divider on lines driven FROM the Uno TO the 3.3 V module.'
      );
    }

    // 5. Role-capability checks (ADC / PWM / DAC)
    if (wire.role === 'adc' && !pin.adc) {
      pushIssue(
        'critical',
        label,
        pin.id,
        'Pin Has No ADC Channel',
        `${pin.id} does not support analog-to-digital conversion on ${board.shortName}.`,
        board.id === 'esp32'
          ? 'Use ADC1 pins (GPIO 32–36, 39) if Wi-Fi is on.'
          : board.id === 'stm32f103'
          ? 'Use PA0–PA7, PB0, or PB1.'
          : 'Use A0–A5.'
      );
    }

    if (wire.role === 'pwm' && !pin.pwm) {
      pushIssue(
        'warning',
        label,
        pin.id,
        board.id === 'uno' ? 'No Hardware PWM on This Pin' : 'PWM Not Supported Here',
        `${pin.id} cannot output hardware PWM on ${board.shortName}.`,
        board.id === 'uno' ? 'Use D3, D5, D6, D9, D10, or D11.' : 'Select a PWM-capable pin from the reference tab.'
      );
    }

    if (wire.role === 'dac' && !pin.dac) {
      pushIssue(
        'critical',
        label,
        pin.id,
        'No True DAC Hardware on This Pin',
        `${pin.id} cannot output a true analog voltage.`,
        board.id === 'esp32' ? 'Use GPIO 25 (DAC1) or GPIO 26 (DAC2).' : 'Use PWM + RC low-pass filter or an external DAC.'
      );
    }

    // 6. Current Limits
    if (pin.weakPinMa && loadMa > pin.weakPinMa && (wire.role === 'output' || wire.role === 'pwm')) {
      pushIssue(
        'critical',
        label,
        pin.id,
        `Exceeds ${pin.id} ${pin.weakPinMa} mA Limit`,
        `STM32 PC13–PC15 are weak VBAT-domain pins limited to 3 mA (2 MHz max speed). Drawing ${loadMa} mA risks malfunction or damage.`,
        'Use a transistor/MOSFET driver or move this load to PA/PB pins (keep ≤ 8 mA).'
      );
    } else if (loadMa > board.absMaxPinCurrentMa && (wire.role === 'output' || wire.role === 'pwm')) {
      pushIssue(
        'critical',
        label,
        pin.id,
        `Pin Current Overload (${loadMa} mA > ${board.absMaxPinCurrentMa} mA max)`,
        `Driving ${loadMa} mA directly from a GPIO will destroy the pin driver (e.g. relay coils, DC motors, buzzers).`,
        'Use an NPN/MOSFET driver with a flyback diode (or a relay/motor driver module with separate supply).'
      );
    } else if (loadMa > board.safePinCurrentMa && (wire.role === 'output' || wire.role === 'pwm')) {
      pushIssue(
        'warning',
        label,
        pin.id,
        `High GPIO Current (${loadMa} mA > ${board.safePinCurrentMa} mA recommended)`,
        `Above ${board.safePinCurrentMa} mA recommended output current on ${board.shortName}.`,
        'Increase series resistance or buffer with a transistor.'
      );
    }

    // 7. Board-specific Gotchas
    if (board.id === 'esp32') {
      if (wire.role === 'adc' && pin.adc === 'ADC2' && toggleState.wifiActive) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'ADC2 Unavailable While Wi-Fi Is Active',
          `${pin.id} belongs to ADC2, which conflicts with the ESP32 Wi-Fi driver.`,
          'Switch this analog sensor to an ADC1 pin: GPIO 32, 33, 34, 35, 36, or 39.'
        );
      }
      if (pin.strapping) {
        pushIssue(
          'warning',
          label,
          pin.id,
          `Strapping Pin Caution (${pin.id})`,
          pin.bootNote || 'Boot mode pin — external pull resistors may break flashing or startup.',
          'Avoid driving this pin directly from active sensors during power-up, or choose a non-strapping GPIO.'
        );
      }
      if ((pin.uart === 'USB_TX' || pin.uart === 'USB_RX') && toggleState.usbSerial) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'Shared With USB Serial / Flashing',
          `${pin.id} carries boot logs and USB serial uploads.`,
          'Move to UART2 (GPIO 16/17) or general GPIOs.'
        );
      }
    }

    if (board.id === 'stm32f103') {
      if (pin.swdPin && toggleState.swdActive) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'Blocks ST-Link SWD Debugging',
          `${pin.id} is used for SWD programming/debugging.`,
          'Leave PA13/PA14 free unless you disable SWD in firmware.'
        );
      }
      if (pin.usbPin && toggleState.usbActive) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'Conflicts With On-Board USB',
          `${pin.id} carries USB Full-Speed D-/D+ lines.`,
          'Move to another free PA/PB pin if you need USB serial/HID.'
        );
      }
      if (pin.crystalPin) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'Connected to 32.768 kHz Crystal',
          pin.bootNote,
          'Leave PC14/PC15 free for RTC oscillator.'
        );
      }
    }

    if (board.id === 'uno') {
      if ((pin.uart === 'USB_TX' || pin.uart === 'USB_RX') && toggleState.usbSerial) {
        pushIssue(
          'warning',
          label,
          pin.id,
          'Shared With USB Upload / Serial Monitor',
          `${pin.id} shares the ATmega16U2 USB bridge.`,
          'Unplug external circuitry before uploading, or use SoftwareSerial on other pins.'
        );
      }
      if ((pin.id === 'A4' || pin.id === 'A5') && toggleState.i2cActive && wire.role !== 'i2c') {
        pushIssue(
          'critical',
          label,
          pin.id,
          'Hardware I2C Trace Collision',
          `${pin.id} is physically wired to the Uno's ${pin.i2c} header. You cannot use it as ${wire.role.toUpperCase()} while I2C is active.`,
          'Move analog sensors to A0–A3 or digital wires to D2–D9.'
        );
      }
      if (pin.id === 'D13' && (wire.role === 'input' || wire.role === 'adc')) {
        pushIssue(
          'info',
          label,
          pin.id,
          'On-Board LED Loading on D13',
          'D13 drives the built-in L LED, which can distort weak input signals.',
          'Prefer D2–D9 for sensitive digital inputs.'
        );
      }
      if (wire.role === 'pwm' && pin.timerNote) {
        pushIssue(
          'info',
          label,
          pin.id,
          `Timer Sharing Note (${pin.id})`,
          pin.timerNote
        );
      }
      if (toggleState.spiActive && pin.id === 'D10' && wire.role === 'input') {
        pushIssue(
          'warning',
          label,
          pin.id,
          'SPI Master SS Rule on D10',
          'If D10 is configured as an input and pulled LOW while SPI is active, the ATmega328P drops out of master mode.',
          'Keep D10 configured as an OUTPUT.'
        );
      }
    }
  }

  // 8. Duplicate Pin Assignments (allow multiple devices sharing the same I2C wire label/role)
  for (const [pinId, entries] of Object.entries(pinUsage)) {
    if (entries.length < 2) continue;
    const allI2c = entries.every((e) => e.role === 'i2c');
    if (allI2c) continue;
    pushIssue(
      'critical',
      entries.map((e) => e.label).join(' + '),
      pinId,
      `Duplicate Pin Conflict on ${pinId}`,
      `${entries.length} separate signals (${entries.map((e) => e.label).join(', ')}) are wired to the same pin.`,
      'Assign each signal to a unique GPIO (only I2C SDA/SCL lines can be shared across unique-address devices).'
    );
  }

  // 9. Total Board Current Budget
  if (totalMa > board.totalBudgetMa) {
    pushIssue(
      'critical',
      'Total GPIO / Board Load',
      'POWER',
      `Total Current Exceeds Budget (${totalMa} mA > ${board.totalBudgetMa} mA)`,
      `${board.budgetLabel}.`,
      'Power high-current loads externally and tie all GNDs together.'
    );
  }

  // Sort: critical -> warning -> info
  const order = { critical: 0, warning: 1, info: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);

  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const okCount = wires.filter(
    (w) => !issues.some((i) => i.pinId === w.pinId && (i.severity === 'critical' || i.severity === 'warning'))
  ).length;

  return { issues, totalMa, board, criticalCount, warningCount, okCount };
}

/* -------------------------------------------------------------------------- */
/*  I2C Bus Address Collision Checker & Backtracking Auto-Solver              */
/* -------------------------------------------------------------------------- */

const I2C_MAP = Object.fromEntries(I2C_DEVICES.map((d) => [d.id, d]));

export function analyzeI2cBus(selectedDevices, hostVoltage = 3.3) {
  const addrBuckets = {};
  const pullupWarnings = [];

  for (const inst of selectedDevices) {
    const spec = I2C_MAP[inst.deviceId];
    if (!spec) continue;
    const addr = inst.address;
    if (!addrBuckets[addr]) addrBuckets[addr] = [];
    addrBuckets[addr].push({ ...inst, spec });

    if (hostVoltage === 3.3 && spec.fiveVoltPullups) {
      pullupWarnings.push(
        `${inst.customName || spec.name} is typically powered at 5 V with pull-ups lifting SDA/SCL to 5 V. On a 3.3 V MCU, use a bidirectional level shifter (unless your STM32 pin is FT 5 V-tolerant and no 3.3 V-only sensor shares the bus).`
      );
    }
  }

  const collisions = Object.entries(addrBuckets)
    .filter(([, list]) => list.length > 1)
    .map(([addrStr, list]) => ({
      address: Number(addrStr),
      hex: formatHexAddr(Number(addrStr)),
      devices: list,
    }))
    .sort((a, b) => a.address - b.address);

  return { addrBuckets, collisions, pullupWarnings };
}

export function autoResolveI2cAddresses(selectedDevices) {
  // Backtracking solver — assigns unique addresses from each device's hardware-selectable options
  const items = selectedDevices.map((inst) => ({
    ...inst,
    options: I2C_MAP[inst.deviceId]?.addresses || [inst.address],
  }));

  // Most-constrained devices first (fixed address before jumper-selectable)
  const order = items
    .map((item, idx) => ({ idx, count: item.options.length }))
    .sort((a, b) => a.count - b.count);

  const assigned = new Array(items.length).fill(null);
  const used = new Set();

  function backtrack(step) {
    if (step === order.length) return true;
    const realIdx = order[step].idx;
    const opts = items[realIdx].options;
    for (const addr of opts) {
      if (used.has(addr)) continue;
      used.add(addr);
      assigned[realIdx] = addr;
      if (backtrack(step + 1)) return true;
      used.delete(addr);
      assigned[realIdx] = null;
    }
    return false;
  }

  if (!backtrack(0)) {
    return { solved: false, devices: selectedDevices };
  }

  return {
    solved: true,
    devices: selectedDevices.map((inst, idx) => ({
      ...inst,
      address: assigned[idx],
    })),
  };
}