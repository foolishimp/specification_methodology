import React from 'react'
import {renderToString} from 'react-dom/server.browser'
import {App,study} from './viewer.jsx'
export {study}
export const render=()=>renderToString(React.createElement(App))
