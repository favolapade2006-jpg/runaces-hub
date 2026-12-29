/**
 * Alias-aware pin conflict, voltage/5V-tolerance, trap, and I2C collision checker.
 */

function normalizeToken(value) {
  return String(value || '').trim().toUpperCase();
}

export function resolveBoardPin(board, rawPin) {
  const token = normalizeToken(rawPin);
  if (!token || !board?.pins) return null;
  return (
    board.pins.find(
      (p) =>
        normalizeToken(p.id) === token ||
        (p.alt || []).some((a) => normalizeToken(a) === token)
    ) || null
  );
}

/**
 * assignments item shape:
 * {
 *   pin: 'D13',                 // user input (alias-aware: 'PA5' === 'D13' on H753ZI)
 *   label: 'HC-SR04 Echo',      // device/signal name
 *   deviceVoltage: '5V',        // '5V' | '3.3V' | '1.8V'
 *   isOutput: false,            // driving pin as output
 *   usesPullup: false,          // needs internal pull-up
 *   isAnalog: false,            // reading as ADC/analog
 *   isI2c: false,               // part of I2C bus
 *   currentMa: 0,               // estimated load current
 * }
 */
export function analyzePinPlan(board, assignments = [], options = {}) {
  const issues = [];
  if (!board) return issues;

  const { usesWifi = false } = options;
  const usedPins = new Map();
  let totalMa = 0;

  if (board.partialPinMap) {
    issues.push({
      severity: 'warn',
      title: `${board.shortName}: Partial pin map`,
      detail: 'Confirm exact pinout and 5 V tolerance in STM32CubeMX / the ST datasheet before wiring hardware.',
    });
  }

  let usesMsspI2c = false;
  let usesMsspSpi = false;

  for (const item of assignments) {
    const rawPin = String(item.pin || '').trim();
    if (!rawPin) continue;

    const matched = resolveBoardPin(board, rawPin);
    const canonical = matched ? matched.id : normalizeToken(rawPin);
    const label = item.label || rawPin;
    const roleText = String(item.role || '').toLowerCase();

    if (item.isI2c || roleText.includes('i2c')) usesMsspI2c = true;
    if (roleText.includes('spi')) usesMsspSpi = true;

    // 1. Duplicate / alias collision
    if (usedPins.has(canonical)) {
      const prev = usedPins.get(canonical);
      issues.push({
        severity: 'error',
        title: `Pin collision on ${canonical}`,
        detail: `"${label}" (${rawPin}) conflicts with "${prev.label}" (${prev.rawPin}) — both map to the same physical pin.`,
      });
    } else {
      usedPins.set(canonical, { label, rawPin });
    }

    // 2. Per-pin & total current
    const ma = Number(item.currentMa) || 0;
    if (ma > 0) {
      totalMa += ma;
      if (board.perPinMaAbs && ma > board.perPinMaAbs) {
        issues.push({
          severity: 'error',
          title: `Overcurrent on ${canonical}`,
          detail: `"${label}" draws ${ma} mA (exceeds ${board.perPinMaAbs} mA absolute max). Drive it through a transistor/MOSFET.`,
        });
      } else if (board.perPinMaRec && ma > board.perPinMaRec) {
        issues.push({
          severity: 'warn',
          title: `High pin current on ${canonical}`,
          detail: `${ma} mA exceeds recommended ${board.perPinMaRec} mA on ${board.shortName}.`,
        });
      }
    }

    // 3. Voltage / 5 V tolerance checks
    const devV = item.deviceVoltage;
    if (devV === '5V' && board.logicVoltage < 4) {
      if (matched?.flags?.includes('adc_analog_not_5vt') && item.isAnalog) {
        issues.push({
          severity: 'error',
          title: `5 V analog input on ${canonical}`,
          detail: `"${label}" feeds 5 V into an ADC pin on a 3.3 V MCU. Pins lose 5 V tolerance in analog mode — add a voltage divider!`,
        });
      } else if (matched?.fiveVoltTol === true && board.fiveVoltMode === 'mixed') {
        issues.push({
          severity: 'info',
          title: `5 V-tolerant input on ${canonical}`,
          detail: matched.flags?.includes('five_v_tol_only_powered')
            ? `${canonical} tolerates 5 V inputs ONLY while 3.3 V power is ON (never outputs 5 V).`
            : `${canonical} is 5 V-tolerant as a digital input only (still outputs 3.3 V).`,
        });
      } else {
        issues.push({
          severity: 'error',
          title: `Overvoltage risk on ${canonical} (3.3 V only)`,
          detail: `"${label}" is 5 V, which can damage ${board.shortName} (${matched?.note || 'non-5V-tolerant pin'}). Use a resistor divider or level shifter.`,
        });
      }
    }

    if (devV === '3.3V' && board.logicVoltage >= 4.5) {
      issues.push({
        severity: 'error',
        title: `5 V → 3.3 V mismatch on ${canonical}`,
        detail: `${board.shortName} uses 5 V logic. Feeding it straight into "${label}" (3.3 V) risks damaging the peripheral — add a level shifter.`,
      });
    }

    // 4. Pin-specific trap flags
    const flags = matched?.flags || [];
    if (flags.includes('psram_reserved')) {
      issues.push({
        severity: 'error',
        title: `Reserved Octal-PSRAM pin (${canonical})`,
        detail: 'GPIO35–37 are used internally on ESP32-S3 N16R8 boards — assigning them crashes the MCU.',
      });
    }
    if (flags.includes('input_only') && item.isOutput) {
      issues.push({
        severity: 'error',
        title: `${canonical} is INPUT ONLY`,
        detail: `"${label}" cannot drive an output signal on ${canonical}.`,
      });
    }
    if (flags.includes('no_pullup') && item.usesPullup) {
      issues.push({
        severity: 'warn',
        title: `No internal pull-up on ${canonical}`,
        detail: 'Wire an external 4.7–10 kΩ pull-up resistor if your sensor or button needs one.',
      });
    }
    if (flags.includes('adc2_wifi') && item.isAnalog && usesWifi) {
      issues.push({
        severity: 'error',
        title: `ADC2 + Wi-Fi conflict on ${canonical}`,
        detail: `ESP32 cannot read ADC2 (${canonical}) reliably while Wi-Fi is active. Move "${label}" to an ADC1 pin.`,
      });
    }
    if (flags.includes('strapping')) {
      issues.push({
        severity: 'warn',
        title: `Boot strapping pin (${canonical})`,
        detail: matched.note || `External loads on ${canonical} can prevent booting or flashing cleanly.`,
      });
    }
    if (flags.includes('open_drain')) {
      issues.push({
        severity: 'warn',
        title: `Open-drain pin (${canonical})`,
        detail: `${canonical} cannot actively drive HIGH — add an external pull-up resistor.`,
      });
    }
    if (flags.includes('jtag_default')) {
      issues.push({
        severity: 'warn',
        title: `JTAG-locked pin (${canonical})`,
        detail: 'Disable JTAGEN fuse or set JTD bit before using PC2–PC5 as GPIO on ATmega32A.',
      });
    }
    if (flags.includes('analog_default')) {
      issues.push({
        severity: 'info',
        title: `${canonical} boots as ANALOG`,
        detail: 'Set ADCON1 = 0x06 in code to enable digital I/O on PORTA/PORTE.',
      });
    }
    if (flags.includes('has_5v_pullup')) {
      issues.push({
        severity: 'warn',
        title: `Onboard 10 kΩ → 5 V pull-up on ${canonical}`,
        detail: 'Mega 2560 pulls D20/D21 up to 5 V internally — do not attach 3.3 V I2C modules directly!',
      });
    }
    if (flags.includes('mega_not_i2c_hint') && (item.isI2c || roleText.includes('i2c'))) {
      issues.push({
        severity: 'error',
        title: `Wrong I2C pin on Mega 2560 (${canonical})`,
        detail: 'A4/A5 are NOT I2C on Mega 2560 — move SDA/SCL to D20/D21.',
      });
    }
    if (flags.includes('usb_uart_bridge')) {
      issues.push({
        severity: 'warn',
        title: `Shared with USB-Serial (${canonical})`,
        detail: `Connecting "${label}" can block firmware uploads or corrupt Serial Monitor logs.`,
      });
    }
    if (flags.includes('usb_bus')) {
      issues.push({
        severity: 'warn',
        title: `Shared with USB data bus (${canonical})`,
        detail: `Using ${canonical} breaks USB communication / DFU flashing.`,
      });
    }
    if (flags.includes('debug_swd') || flags.includes('debug_jtag') || flags.includes('debug_icsp')) {
      issues.push({
        severity: 'warn',
        title: `Shared with debugger/programmer (${canonical})`,
        detail: `Reusing ${canonical} can block flashing or step-debugging.`,
      });
    }
    if (flags.includes('eth_phy')) {
      issues.push({
        severity: 'warn',
        title: `Shared with onboard Ethernet PHY (${canonical})`,
        detail: 'Pin is wired to the Nucleo-144 RMII Ethernet PHY by default.',
      });
    }
    if (flags.includes('uart_spi_clash')) {
      issues.push({
        severity: 'warn',
        title: `UART RX / SPI SDO clash on ${canonical}`,
        detail: 'On PIC18F4550, RC7 cannot run EUSART RX and SPI output at the same time.',
      });
    }
    if (flags.includes('low_drive_3ma') && ma > 3) {
      issues.push({
        severity: 'error',
        title: `3 mA max sink exceeded on ${canonical}`,
        detail: `PC13–PC15 on STM32 are limited to ~3 mA (2 MHz max).`,
      });
    }
    if (flags.includes('analog_switch') && ma > 1) {
      issues.push({
        severity: 'error',
        title: `Analog switch current limit (±1 mA) on ${canonical}`,
        detail: 'PC2_C / PC3_C on STM32H753ZI pass through analog switches — keep current under 1 mA.',
      });
    }
    if (flags.includes('rstdisbl_risk')) {
      issues.push({
        severity: 'warn',
        title: `Reset-disable fuse trap on ${canonical}`,
        detail: 'Using PB5 as GPIO via RSTDISBL disables normal ISP programming.',
      });
    }
    if (flags.includes('adc3_lse_errata') && item.isAnalog) {
      issues.push({
        severity: 'info',
        title: `ADC3 LSE errata on ${canonical}`,
        detail: 'PF3–PF10 drop to 12-bit when LSE is enabled (ES0392). Use A0 (PA3) / A1 (PC0) for 16-bit.',
      });
    }
    if (flags.includes('onboard_led')) {
      issues.push({
        severity: 'info',
        title: `Onboard LED attached (${canonical})`,
        detail: 'Built-in LED resistor adds load — avoid sensitive high-impedance sensors on this pin.',
      });
    }
  }

  // Board-level MSSP & total current checks
  if (usesMsspI2c && usesMsspSpi && (board.id === 'pic16f877a' || board.id === 'pic18f4550' || board.id === 'msp430g2553')) {
    issues.push({
      severity: 'error',
      title: 'Shared peripheral bus conflict (I2C + SPI)',
      detail: `${board.shortName} shares one hardware serial engine (MSSP/USCI_B0) between I2C and SPI — they cannot operate simultaneously.`,
    });
  }

  if (board.totalMaAbs && totalMa > board.totalMaAbs) {
    issues.push({
      severity: 'error',
      title: `Total GPIO current exceeded (${totalMa} mA / ${board.totalMaAbs} mA)`,
      detail: `Combined load exceeds ${board.shortName}'s total package limit.`,
    });
  }

  return issues;
}

/**
 * Checks 7-bit I2C addresses for duplicates and reserved ranges.
 * devices: [{ name: 'OLED SSD1306', address: '0x3C' }]
 */
export function checkI2cCollisions(devices = []) {
  const issues = [];
  const seen = new Map();

  for (const dev of devices) {
    const raw = String(dev.address || '').trim().replace(/^0x/i, '');
    if (!raw) continue;
    const val = parseInt(raw, 16);
    if (Number.isNaN(val) || val < 0 || val > 0x7f) {
      issues.push({
        severity: 'error',
        title: `Invalid I2C address for "${dev.name || 'Device'}"`,
        detail: `"${dev.address}" is not a valid 7-bit hex address (use 0x08–0x77).`,
      });
      continue;
    }

    const hex = `0x${val.toString(16).toUpperCase().padStart(2, '0')}`;
    if (val <= 0x07 || val >= 0x78) {
      issues.push({
        severity: 'warn',
        title: `Reserved 7-bit I2C address (${hex})`,
        detail: `"${dev.name || 'Device'}" uses a reserved I2C address range.`,
      });
    }

    if (seen.has(hex)) {
      issues.push({
        severity: 'error',
        title: `I2C collision at ${hex}`,
        detail: `"${dev.name || 'Device'}" collides with "${seen.get(hex)}". Change an AD0/ADDR solder jumper or add a TCA9548A mux.`,
      });
    } else {
      seen.set(hex, dev.name || 'Device');
    }
  }

  return issues;
}