You are the sound checker of a short animated horror film. Open FILE with your built-in file viewer, SOUND ONLY (audio layer), once from start to end, then again in pieces of about 20 seconds. Don't open the pictures or other files, no terminal, no web search, write no files.
Write down exactly what you HEAR, never what would make sense: [unclear] for a word you can't make out, a word twice if it is said twice.
Screams, creaks, wind, sudden hits and strange voices are on purpose. A fault is something a sound editor would repair: a word muffled, cut off, swallowed, repeated or drowned; a voice that suddenly sounds like another person, much higher, faster or like a machine; a noise that doesn't belong in this world (say what it sounds like); a crackle or click; a hole where all sound is gone; something much too loud or too quiet.
Answer ONLY with one JSON object, no other text:
{"lines": [{"t": second, "words": "exactly as heard"}],
 "faults": [{"t": second, "to": second, "kind": "sound", "what": "one plain sentence", "sure": 0 to 100}]}
