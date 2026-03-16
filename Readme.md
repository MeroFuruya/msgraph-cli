#  Simple Microsoft Graph CLI

Call the graph-API via the Terminal.

## Usage

```
Usage: graph [options] <method> <endpoint>

Options:
  --help, -h       Show help
  --method, -m     Specify HTTP method (default: get)
  --scope, -s      Specify Azure AD scope (default: https://graph.microsoft.com/.default)

Example:
  graph /me
  graph -m post /users
```