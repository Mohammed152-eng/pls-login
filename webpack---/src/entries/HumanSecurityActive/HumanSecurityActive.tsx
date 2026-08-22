import * as React from 'react';
import ReactDOM from 'react-dom';

import type {AppConfig} from '../initialize';
import HumanSecurityActiveModal from './HumanSecurityActiveModal';
import {initialize} from '../initialize';

const app = (config: AppConfig<'HumanSecurityActive'>) => {
  const {send, subscribe, root} = config;
  ReactDOM.render(
    <HumanSecurityActiveModal subscribe={subscribe} sendMessage={send} />,
    root,
  );
};

initialize({
  app,
  owner: 'checkout',
});
