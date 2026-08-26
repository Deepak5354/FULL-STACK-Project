const dns = require('dns').promises;
const net = require('net');

function isPrivateIpv4(address) {
  const octets = address.split('.').map(Number);
  return octets[0] === 10 || octets[0] === 127 ||
    (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
    (octets[0] === 192 && octets[1] === 168) ||
    octets[0] === 0 || (octets[0] === 169 && octets[1] === 254);
}

function isPrivateAddress(address) {
  if (net.isIPv4(address)) return isPrivateIpv4(address);
  if (net.isIPv6(address)) return address === '::1' || address.startsWith('fc') || address.startsWith('fd') || address.startsWith('fe80:');
  return true;
}

async function assertSafeTarget(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Registered API has an invalid base URL');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('Registered API URL must be HTTP(S) without embedded credentials');
  }

  const addresses = await dns.lookup(parsed.hostname, { all: true });
  if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error('Requests to private or local network targets are blocked');
  }
  return parsed;
}

module.exports = { assertSafeTarget };