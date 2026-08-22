import type {SendFn} from '../setupMessages';

const loadHumanSecurityActiveJs = (
  sendMessage: SendFn<'HumanSecurityActive'>,
  retries = 2,
  timeout = 2000,
): Promise<void> => {
  const altDomain = 'px-cdn.net';
  const defaultDomain = 'px-cloud.net';
  // @ts-expect-error TS2339 - Property '_pxAppId' does not exist on type 'Window & typeof globalThis'.
  const path = `${window._pxAppId}/captcha.js?a=c&m=0&u=${window._pxUuid}&v=${window._pxVid}`;

  function createScript(domain: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://captcha.${domain}/${path}`;
      script.async = true;

      const timeoutId = setTimeout(() => {
        reject(new Error(`Timeout loading script from ${domain}`));
      }, timeout);

      script.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error(`Failed to load script from ${domain}`));
      };

      script.onload = () => {
        clearTimeout(timeoutId);
        resolve();
      };

      if (!document.body) {
        throw new Error('Unexpectedly missing <body>.');
      }

      document.body.appendChild(script);
    });
  }

  const attemptLoad = (attemptsLeft: number): Promise<void> => {
    return createScript(defaultDomain)
      .catch(() => createScript(altDomain))
      .catch((error: Error) => {
        sendMessage({
          type: 'event',
          name: 'human-security-load-timeout',
          data: {retries: retries - attemptsLeft, error: error.message},
        });

        if (attemptsLeft > 0) {
          return attemptLoad(attemptsLeft - 1);
        } else {
          throw error;
        }
      });
  };

  return attemptLoad(retries);
};

export default loadHumanSecurityActiveJs;
