// TCC MSG91 OTP widget integration (otp-widget-builder 2.0.0, Path B).
// Widget-scoped browser credentials only; no MSG91 account authkey lives here.
// Every setting (OTP length, captcha provider, Truecaller, channels, timers,
// limits, magic link) is fetched from getWidgetProcess on every load().

import { createOtpWidgetCore } from './msg91-otp-core.js';

export const TCC_MSG91_CONFIG = {
  widgetId: '366c4430514e313936373836',
  tokenAuth: '605355TQMGZnFNcEx6b354505P1',
  environment: 'production',
  // TCC accounts verify an Indian mobile number: when the dashboard allows both
  // mobile and email, hide the email option.
  hideMethod: 'email',
};

export function createTccMsg91Widget({ captchaContainer, onChange, onSuccess, onFailure }) {
  return createOtpWidgetCore({
    ...TCC_MSG91_CONFIG,
    captchaContainer,
    onChange,
    onSuccess,
    onFailure,
  });
}
