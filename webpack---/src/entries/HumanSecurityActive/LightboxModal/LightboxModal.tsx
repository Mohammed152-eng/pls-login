import './LightboxModal.css';

import classNames from 'classnames';
import * as React from 'react';

const {useState, useEffect} = React;

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- used only as a type
const lightboxModalSizes = {
  '340x240+': '340x240+', // 340x240+ size will not scroll its contents. We'll allow its height to grow.
} as const;
export type LightboxModalSize = keyof typeof lightboxModalSizes;

type Props = {
  isLoading: boolean;
  isOpen: boolean;
  children: React.ReactElement<React.ComponentProps<React.ElementType>>;
  renderLoading: () => React.ReactElement<
    React.ComponentProps<React.ElementType>
  >;
  showCloseButton: boolean;
  onRequestClose: () => void;
  closeText: string;
  size: LightboxModalSize;
  useStripeBrandedUI?: boolean;
};

const stopPropagation = (e: any) => e.stopPropagation();

const CloseIcon = (): React.ReactElement => (
  <svg
    className="LightboxModalClose-icon"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M3 3l10 10M13 3L3 13"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const LightboxModal = (
  props: Props,
): React.ReactElement<React.ComponentProps<React.ElementType>> => {
  const {
    isLoading,
    isOpen,
    children,
    renderLoading,
    showCloseButton,
    onRequestClose,
    closeText,
    size,
    useStripeBrandedUI = false,
  } = props;

  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    if (isLoading) {
      setShowLoading(true);
    }
  }, [isLoading]);

  const handleTransitionEnd = () => {
    setShowLoading(false);
  };

  const classes = classNames('LightboxModal', {
    'LightboxModal-open': isOpen,
    'LightboxModal-contentLoaded': !isLoading,
    'LightboxModal-340x240': size === '340x240+',
    'LightboxModal-closeHidden': !showCloseButton,
    'LightboxModal-stripeBranded': useStripeBrandedUI,
  });

  const bodyClasses = classNames('LightboxModalBody', {
    'LightboxModalBody-noscroll': size === '340x240+',
  });

  return (
    <div className={classes}>
      <div className="LightboxModalPosition">
        <div className="LightboxModalSize">
          <div
            className="LightboxModalContainer"
            onClick={stopPropagation}
            role="dialog"
          >
            {useStripeBrandedUI ? (
              <div className={bodyClasses}>
                {showCloseButton ? (
                  <div className="LightboxModalCloseContainer">
                    <button
                      type="button"
                      className="LightboxModalClose"
                      onClick={onRequestClose}
                      aria-label={closeText || 'Close'}
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                ) : null}
                {showLoading ? (
                  <div
                    className="LightboxModalLoadingIndicator"
                    onTransitionEnd={handleTransitionEnd}
                  >
                    {renderLoading()}
                  </div>
                ) : null}
                <div className="LightboxModalContent">{children}</div>
              </div>
            ) : (
              <>
                {/* @ts-expect-error - TS2367 - This condition will always return 'true' since the types '"340x240+"' and '"fullScreen"' have no overlap. */}
                {size !== 'fullScreen' ? (
                  <div className="LightboxModalHeader">
                    {showCloseButton ? (
                      <button
                        type="button"
                        className="LightboxModalClose"
                        onClick={onRequestClose}
                        // prevent highlighting after a click
                        onMouseDown={(e) => e.preventDefault()}
                      >
                        {closeText}
                      </button>
                    ) : null}
                  </div>
                ) : null}
                <div className={bodyClasses}>
                  {showLoading ? (
                    <div
                      className="LightboxModalLoadingIndicator"
                      onTransitionEnd={handleTransitionEnd}
                    >
                      {renderLoading()}
                    </div>
                  ) : null}
                  <div className="LightboxModalContent">{children}</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LightboxModal;
