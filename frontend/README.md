
## Language support

CommercePulse includes English (`en`) and Arabic (`ar`) interface translations. Translation strings are maintained separately in `src/locales/en.json` and `src/locales/ar.json`, with a shared lookup helper in `src/i18n/index.js`. The selected language is persisted in browser local storage (`cp_language`), and Arabic switches the document direction to RTL while English uses LTR. Use the language selector in the application header or sign-in screen to switch languages.
