export const getUrlQueryObj = (url: string) => {
  const queryObj: Record<string, string> = {};
  // Parse the document and hash-router queries before decoding their values.
  // Decoding the whole URL first splits an encoded callback's own query/hash,
  // dropping luckycola_state and exposing nested flags as top-level options.
  const hashIndex = url.indexOf('#');
  const documentUrl = hashIndex < 0 ? url : url.slice(0, hashIndex);
  const fragment = hashIndex < 0 ? '' : url.slice(hashIndex + 1);
  for (const part of [documentUrl, fragment]) {
    const queryIndex = part.indexOf('?');
    if (queryIndex < 0) continue;
    new URLSearchParams(part.slice(queryIndex + 1)).forEach((value, key) => {
      if (value) Object.defineProperty(queryObj, key, {
        value, enumerable: true, configurable: true, writable: true,
      });
    });
  }
  return queryObj;
};
