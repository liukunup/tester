# Device MCP

This folder contains the MCP server package and related resources.

## Structure

```
mcp/
├── skills/
│   └── tester/          # Tester skill for generating device test scripts
│       └── SKILL.md     # Skill definition
└── README.md           # This file
```

## Usage

The main device-mcp package is published to npm at `@liukunup/device-mcp`.

### Using the Tester Skill

The `tester` skill helps generate test scripts for device management:

```bash
# Load the skill
/skill tester

# Generate tests for:
# - Android (ADB)
# - iOS (go-ios)
# - Serial devices
```

See `skills/tester/SKILL.md` for full documentation.
