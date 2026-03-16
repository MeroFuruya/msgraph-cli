#!/usr/bin/env node

const {
  ClientOptions,
  Client,
  GraphRequest,
  GraphError,
} = require('@microsoft/microsoft-graph-client');
const { TokenCredentialAuthenticationProvider } = require('@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials');
const { EnvironmentCredential } = require('@azure/identity');
const { colorize } = require('json-colorizer')
const { createColors } = require('colorette')

const { parseArguments, getNamedArgumentValue } = require('./arg');
const { namedArguments, positionalArguments } = parseArguments(process.argv.slice(2));

const stderr = process.stderr;
const stdout = process.stdout;


const methods = ['get', 'post', 'put', 'patch', 'delete'];

async function main() {
  if (getNamedArgumentValue(namedArguments, ['help', 'h'])) {
    stderr.write([
      `Usage: graph [options] <method> <endpoint>`,
      '',
      'Options:',
      '  --help, -h       Show help',
      '  --method, -m     Specify HTTP method (default: get)',
      '  --scope, -s      Specify Azure AD scope (default: https://graph.microsoft.com/.default)',
      '',
      'Example:',
      `  graph /me`,
      `  graph -m post /users`,
      ''
    ].join('\n'));
  }


  // parse Method
  let method = getNamedArgumentValue(namedArguments, ['method', 'm']) ?? 'get';
  if (typeof method !== 'string') {
    stderr.write('Method must be a string\n');
    process.exit(1);
  }
  method = method.toLowerCase();
  if (!methods.includes(method)) {
    stderr.write(`Method must be one of ${methods.join(', ')}\n`);
    process.exit(1);
  }

  // parse Scope
  const scopes = [];
  let scopesParam = getNamedArgumentValue(namedArguments, ['scope', 's']);
  if (typeof scopesParam === 'string') {
    scopes.push(scopesParam);
  } else if (Array.isArray(scopesParam)) {
    for (const scope of scopesParam) {
      if (typeof scope !== 'string') {
        stderr.write('Scope must be a string\n');
        process.exit(1);
      }
      scopes.push(scope);
    }
  } else {
    scopes.push('https://graph.microsoft.com/.default');
  }

  // parse Endpoint
  if (positionalArguments.length === 0) {
    stderr.write('Endpoint is required\n');
    process.exit(1);
  }
  const endpoint = positionalArguments[0];

  process.on('unhandledRejection', (reason) => {
    stderr.write(`Unhandled Rejection: ${reason}\n`);
    process.exit(1);
  });

  // create Graph client
  const credential = new EnvironmentCredential();
  const authProvider = new TokenCredentialAuthenticationProvider(credential, {
    scopes,
  });
  const clientOptions = {
    authProvider,
  };
  const client = Client.initWithMiddleware(clientOptions);

  try {
    const response = await client.api(endpoint)[method]();
    stdout.write(colorize(JSON.stringify(response, null, 2), { colors: createColors() }) + '\n');
  } catch (error) {
    if (error instanceof GraphError) {
      stderr.write(`Graph Error: ${error.message}\n`);
      if (error.code) stderr.write(`Code: ${error.code}\n`);
      if (error.statusCode) stderr.write(`Status Code: ${error.statusCode}\n`);
      if (error.responseBody) stderr.write(`Response Body: ${colorize(JSON.stringify(error.responseBody, null, 2), { colors: createColors() })}\n`);
    } else {
      stderr.write(`Error: ${error}\n`);
    }
    process.exit(1);
  }
}

main().catch((error) => {
  stderr.write(`Error: ${error}\n`);
  process.exit(1);
});
