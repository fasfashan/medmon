const id = 'CBMitwFBVV95cUxNNUlScWxEZWRBLVQ0VnZ3SF9HUVBoOHFRMDdFZi0yU25Lc3FLZ3MzUWRlRTFLRTlVREhJR1lGMjhCazNobjE5d3lfWnJPNGtUcGVIbUFwV2FKZWRZWjAtSGI1bnhVTXZIbGVLYkE5MjJWM0NqcHhPcm5JX042V0p2ZkJMZExlUzc5cmFiQkZ5MHJ5OXBTVkpqZVlnWUlmODdXZF93YnBWTnAxRE5CUHRB0gG8AUFVX3lxTFBJUXNBVklLbl9wM0RFNWpDMzlsaE5GYWEyUUp6TTd6OFpNUzlFZFdBR0FlX1BVR2djLXF2VjBUTkQ0TWM1aTQ0S1BUNHR6ZFd3QnR3T2drd2V4ZnNyX3hfVWJ3ek5sQnlXUVBLNFkxMW5La1FURjRFa2F1c09CNzFMNU5uRVpUaWpScEZpMjhjRGg4ZEtFSU4xUm1PZ1ZIdEVfX2N3YmN6MVFqRXFnOWFHZHFnTQ';
const buf = Buffer.from(id.replace(/-/g,'+').replace(/_/g,'/'), 'base64');

// Try to find URL in the raw bytes
const str = buf.toString('utf8', 0, buf.length);
console.log('Raw hex (first 20 bytes):', buf.subarray(0, 20).toString('hex'));
console.log('Raw utf8 (first 200 chars):', str.slice(0, 200));

// The protobuf has field 1 (string) starting at offset 2, field 2 starting later
// Field 1 = tag 0x08 (field 1, wire type 0) or 0x0a (field 1, wire type 2 = length-delimited)
// CBMi = 0x08 0x13 0x22 => wait, let's look at it
// Actually CBMi base64 = 0x08 0x13 0x22 ...
// 0x08 = field 1, varint; 0x13 = 19; 0x22 = field 4, length-delimited? No...
// Let me just scan for http
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 0x68 && buf[i+1] === 0x74 && buf[i+2] === 0x74 && buf[i+3] === 0x70) {
    // Found "http"
    let end = i;
    while (end < buf.length && buf[end] >= 0x20 && buf[end] < 0x7f) end++;
    console.log('URL at offset', i, ':', buf.subarray(i, end).toString('utf8'));
  }
}
