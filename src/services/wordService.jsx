import { supabase } from '../supabaseClient';

/**
 * Fetches a random curated answer word from Supabase filtered by string length.
 * @param {number} length - The targeted character length of the word (e.g., 5, 6, 7).
 * @returns {Promise<{word: string, definition: string}>}
 */
export const fetchGameWordByLength = async (length) => {
  try {
    // 1. Fetch target pool matching the verification criteria
    const { data, error } = await supabase
      .from('word_pool')
      .select('word')
      .eq('is_answer', true);

    if (error) throw error;

    // 2. Filter down strictly by array character bounds
    const matchingPool = data.filter((item) => item.word.length === length);

    if (matchingPool.length === 0) {
      throw new Error(`No matching target records found for length criteria: ${length}`);
    }

    // 3. Extract a random index offset from the array bounds
    const randomOffset = Math.floor(Math.random() * matchingPool.length);
    const chosenRecord = matchingPool[randomOffset];

    return {
      word: chosenRecord.word.toUpperCase(),
      definition: chosenRecord.definition || 'No context definition compiled.',
    };
  } catch (error) {
    console.error('Database connection exception caught in wordService:', error.message);
    throw error;
  }
};

/**
 * Validates whether a user's typed guess exists anywhere inside the entire dictionary pool.
 * @param {string} guess - The typed uppercase string variation.
 * @returns {Promise<boolean>}
 */
export const verifyValidDictionaryWord = async (guess) => {
  const cleanWord = guess.toLowerCase().trim();
  try {
      // 1. Check local Supabase table first (Fastest)
      const { data, error } = await supabase
        .from('word_pool')
        .select('word')
        .eq('word', cleanWord)
        .maybeSingle();

      if (!error && data) {
        return true; // Valid word found in database
      }

      // 2. Fallback: Query public Free Dictionary API for legitimate English words
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${cleanWord}`);
      
      // If HTTP status is 200 OK, the word exists in the English dictionary
      if (response.ok) {
        return true;
      }

      // Returns false if 404 Not Found (gibberish like 'chwer', 'cbhet')
      return false;

    } catch (error) {
      console.error('Validation check failed:', error.message);
      // Safety net: Allow input if network API fails to avoid breaking game flow
      return false;
    }
};