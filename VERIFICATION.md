# Verification

Source: the supplied Pipe Expansion Calculator.xlsx, Calculation and Tables sheets.

- All six material coefficients, four expansion types, 15 selectable sizes and **298 lookup rows** were compared directly to the supplied workbook.
- **7,138 sizing cases passed:** every source row plus combinations covering all materials, types and selectable sizes at movement boundaries, including just above and below 1, 1.5, 2, 4, 5 and 10 inches.
- **96 thermal cases passed** across all materials, four run lengths, heating, cooling, negative temperatures and zero temperature difference.
- The workbook's cached default result matched: ΔT 130°F; movement 1.4664 in; width 3'-0"; height 6'-0".
- Empty fields, zero/negative lengths, embedded data, script syntax, manifest and icon sizes were checked.
- A phone-width browser layout check confirmed no horizontal overflow at a 375 px content width.
- Browser checks confirmed the default result, a copper Metraloop selection, cooling, unsupported materials, out-of-range movement, blank-input validation, saving and recovery after reload. The browser reported **Ready offline**, confirming service-worker activation after precaching.

These checks verify the conversion against the supplied workbook. They do not independently validate the manufacturer's chart data or engineering applicability. Installation and an airplane-mode launch still need to be checked on the user's physical Android and iPhone; neither physical phone was available during development.
