declare module 'react-google-recaptcha' {
  import React from 'react';

  export default class ReCAPTCHA extends React.Component {
    execute(): void;
    reset(): void;
    getValue(): string | null;
  }
}
