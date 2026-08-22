import './HumanSecurityActive.css';
import * as React from 'react';
import {Cookies, LocalStorage} from '@stripe-internal/stripe-cookies';
import loadHumanSecurityActiveJs from './loadHumanSecurityActiveJs';
import type {HumanSecurityActiveInboundPayload as InboundPayload} from '../../shared/HumanSecurityActiveTypes';
import LightboxModal from './LightboxModal/LightboxModal';
import LoadingSpinner from './LightboxModal/LoadingSpinner';
import type {SendFn, SubscribeFn} from '../setupMessages';

const {useEffect, useState, useCallback} = React;

type Props = {
  subscribe: SubscribeFn<'HumanSecurityActive'>;
  sendMessage: SendFn<'HumanSecurityActive'>;
};

const retrieveHumanSecurityCookies = () => {
  const cookies = new Cookies();
  const localStorage = new LocalStorage();

  let px3 = cookies.get('_px3');
  let pxvid = cookies.get('_pxvid');
  let pxcts = cookies.get('pxcts');
  const x_px_cookies = localStorage.get('x-px-cookies');

  if (px3 === null || pxvid === null || pxcts === null) {
    if (x_px_cookies) {
      const cookiePairs = x_px_cookies
        .split(';')
        .map((pair: string) => pair.trim());
      cookiePairs.forEach((pair) => {
        const [key, value] = pair.split('=');
        switch (key) {
          case '_px3':
            if (px3 === null) px3 = value;
            break;
          case '_pxvid':
            if (pxvid === null) pxvid = value;
            break;
          case 'pxcts':
            if (pxcts === null) pxcts = value;
            break;
          default:
            break;
        }
      });
    }
  }

  return {
    _px3: px3,
    _pxvid: pxvid,
    _pxcts: pxcts,
  };
};

const Loading = () => <LoadingSpinner />;

const HumanSecurityModal = (props: Props): React.ReactElement => {
  const [config, setConfig] = useState<InboundPayload | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const {subscribe, sendMessage} = props;

  useEffect(() => {
    subscribe(async (cfg: InboundPayload) => {
      try {
        setConfig(cfg);
        sendMessage({
          type: 'event',
          name: 'human-security-loading-script',
        });

        // @ts-expect-error - Property '_pxVid' does not exist on type 'Window & typeof globalThis'.
        window._pxVid = cfg.vid;
        // @ts-expect-error - Property '_pxUuid' does not exist on type 'Window & typeof globalThis'.
        window._pxUuid = cfg.uuid;
        // @ts-expect-error - Property '_pxAppId' does not exist on type 'Window & typeof globalThis'.
        window._pxAppId = cfg.appId;
        if (process.env.NODE_ENV === 'development') {
          // Human security matches our localhost's http, this will hard set it to https so we aren't blocked by csp in development
          // @ts-expect-error - Property '_pxJsClientSrc' does not exist on type 'Window & typeof globalThis'.
          window._pxJsClientSrc = `https://client.px-cloud.net/${window._pxAppId}/main.min.js`;
        }
        // @ts-expect-error - Property '_pxSelectedLocale' does not exist on type 'Window & typeof globalThis'.
        window._pxSelectedLocale = cfg.locale;

        // @ts-expect-error - Property '_asyncInit' does not exist on type 'Window & typeof globalThis'.
        window[`${window._pxAppId}_asyncInit`] = function (px: any) {
          px.Events.on('captcha', function (event: any) {
            sendMessage({
              type: 'event',
              name: `human-security-${event}`,
            });
          });
        };

        if (cfg.useStripeBrandedUI) {
          // @ts-expect-error - Property '_pxAppId' does not exist on type 'Window & typeof globalThis'.
          window[`_${window._pxAppId}`] = {
            challenge: {
              view: {
                fillColor: '#635bff',
                height: 60,
                backgroundColor: '#ffffff',
                borderColor: '#635bff',
                borderWidth: 2,
                textColor: '#635bff',
                fontSize: 40,
                borderRadius: 18,
                fontWeight: 500,
                animation: true,
                centered: true,
              },
            },
          };
        } else {
          // @ts-expect-error - Property '_pxAppId' does not exist on type 'Window & typeof globalThis'.
          delete window[`_${window._pxAppId}`];
        }

        await loadHumanSecurityActiveJs(sendMessage)
          .then(() => {
            sendMessage({
              type: 'event',
              name: 'human-security-loaded-script',
            });
          })
          .catch(() => {
            setLoading(false);
            setHasError(true);
          });

        // @ts-expect-error - Property '_pxOnCaptchaSuccess' does not exist on type 'Window & typeof globalThis'.
        window._pxOnCaptchaSuccess = async (isValid) => {
          if (isValid) {
            setVerifying(true);
            setTimeout(() => {
              setLoading(true);
            }, 250);
            sendMessage({
              type: 'response',
              isValid,
              ...retrieveHumanSecurityCookies(),
            });
          }
        };
      } catch (e) {
        setLoading(false);
        setHasError(true);
      }
    });
  }, [subscribe, sendMessage]);

  const handleClose = useCallback(() => {
    sendMessage({
      type: 'cancel',
    });
  }, [sendMessage]);

  const useStripeBrandedUI = config?.useStripeBrandedUI ?? false;

  return (
    <div className={config?.wrapperClass || ''}>
      <LightboxModal
        renderLoading={Loading}
        isOpen
        isLoading={!config}
        showCloseButton={
          !!config && !verifying && (config.showCloseButton ?? true)
        }
        onRequestClose={handleClose}
        closeText={config ? config.closeText : ''}
        size="340x240+"
        useStripeBrandedUI={useStripeBrandedUI}
      >
        <div
          className={
            useStripeBrandedUI
              ? 'HumanSecurity-container HumanSecurity-container--stripeBranded'
              : 'HumanSecurity-container'
          }
        >
          {config ? (
            <div className="HumanSecurity-header">
              <div className="HumanSecurity-title">{config.headerText}</div>
              <div className="HumanSecurity-subtitle">
                {config.instructionText}
              </div>
            </div>
          ) : null}
          <div className="HumanSecurity-root-container">
            <div id="px-captcha" />
            {loading ? <LoadingSpinner /> : null}
            {hasError && config?.errorText ? (
              <div className="HumanSecurity-error">{config.errorText}</div>
            ) : null}
          </div>
        </div>
      </LightboxModal>
    </div>
  );
};

export default HumanSecurityModal;
