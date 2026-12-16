# Add languages and read-aloud

## What will change
- Add an English, Bangla, and Arabic selector in Studio → Look. Keep the selection on the device and apply the chosen language across CuriousZen's visible controls and messages.
- Ask future fact and quiz generation to return content in the selected language. Switch the document language and reading direction for Arabic.
- Add a play/stop control to each fact that reads its headline and details aloud using the browser's built-in speech voices, selecting the matching language.

## Technical approach
- Use one shared client-side language context for persistence, translations, and document `lang`/`dir`; leave saved facts intact when changing languages.
- Pass a validated language code through the existing TanStack server functions and include it in the current AI prompts without changing the model or provider.
- Use the browser SpeechSynthesis API; do not upload text or audio to a third party.

## Verification
- Check the preview in English, Bangla, and Arabic, including Arabic direction and the Studio selector.
- Exercise fact speech with a browser speech stub, verify stop behavior, and check offline/unsupported handling.
- Run the app's build checks and inspect the resulting errors.
