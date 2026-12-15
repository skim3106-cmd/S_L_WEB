(() => {
  const storageKey = "slWebLockScreenPin";
  const iterations = 120000;
  const encoder = new TextEncoder();

  function getCrypto() {
    if (!window.crypto?.subtle) {
      throw new Error("PIN setup requires a secure browser connection.");
    }
    return window.crypto;
  }

  function encodeBase64(bytes) {
    return window.btoa(String.fromCharCode(...bytes));
  }

  function decodeBase64(value) {
    return Uint8Array.from(window.atob(value), (character) => character.charCodeAt(0));
  }

  function readPinRecord() {
    let stored;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch (error) {
      throw new Error(`PIN storage is unavailable: ${error.message}`);
    }
    if (stored === null) return null;

    let record;
    try {
      record = JSON.parse(stored);
    } catch {
      throw new Error("Saved PIN data is invalid. Remove it and set a new PIN.");
    }
    if (
      !record ||
      typeof record.salt !== "string" ||
      typeof record.hash !== "string" ||
      !Number.isInteger(record.iterations) ||
      record.iterations < 1
    ) {
      throw new Error("Saved PIN data is invalid. Remove it and set a new PIN.");
    }
    return record;
  }

  async function derivePinHash(pin, salt, workFactor) {
    const cryptoApi = getCrypto();
    const key = await cryptoApi.subtle.importKey(
      "raw",
      encoder.encode(pin),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    return new Uint8Array(await cryptoApi.subtle.deriveBits({
      name: "PBKDF2",
      salt,
      iterations: workFactor,
      hash: "SHA-256"
    }, key, 256));
  }

  async function setPin(pin) {
    if (!/^[0-9]{4,8}$/.test(pin)) {
      throw new Error("Choose a PIN with 4–8 digits.");
    }
    const cryptoApi = getCrypto();
    const salt = cryptoApi.getRandomValues(new Uint8Array(16));
    const hash = await derivePinHash(pin, salt, iterations);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        salt: encodeBase64(salt),
        hash: encodeBase64(hash),
        iterations
      }));
    } catch (error) {
      throw new Error(`PIN could not be saved: ${error.message}`);
    }
  }

  async function verifyPin(pin) {
    if (!/^[0-9]{4,8}$/.test(pin)) return false;
    const record = readPinRecord();
    if (!record) return false;

    let salt;
    let expected;
    try {
      salt = decodeBase64(record.salt);
      expected = decodeBase64(record.hash);
    } catch {
      throw new Error("Saved PIN data is invalid. Remove it and set a new PIN.");
    }
    if (salt.length !== 16 || expected.length !== 32) {
      throw new Error("Saved PIN data is invalid. Remove it and set a new PIN.");
    }

    const actual = await derivePinHash(pin, salt, record.iterations);
    let difference = 0;
    for (let index = 0; index < expected.length; index += 1) {
      difference |= expected[index] ^ actual[index];
    }
    return difference === 0;
  }

  function removePin() {
    try {
      window.localStorage.removeItem(storageKey);
    } catch (error) {
      throw new Error(`PIN could not be removed: ${error.message}`);
    }
  }

  window.AndroidWebPinLock = {
    isSet: () => readPinRecord() !== null,
    set: setPin,
    verify: verifyPin,
    remove: removePin
  };
})();
