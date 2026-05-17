import type { Student, Workshop, User } from '../types';

// Use cast to any to avoid TS error while maintaining standard Vite pattern
const SCRIPT_URL = ((import.meta as any).env.VITE_SHEETDB_URL || 'https://script.google.com/macros/s/AKfycbzLhVB8vUX2U4w_tyIhaZAFgGIYK-DGs3YlmGbn0iqHrb6fS5q48pOZ06l0XfU-c9wP/exec').trim();

export const getAllData = async () => {
  try {
    if (!SCRIPT_URL || SCRIPT_URL === 'undefined' || SCRIPT_URL.length < 10) {
      throw new Error('Google Sheet URL is missing or invalid. Please check your settings.');
    }
    
    // Ensure the URL is valid by checking for protocol
    let finalUrl = SCRIPT_URL.startsWith('http') ? SCRIPT_URL : `https://${SCRIPT_URL}`;
    
    // Help users who might have pasted the edit URL instead of the exec URL
    if (finalUrl.includes('script.google.com') && finalUrl.includes('/edit')) {
      finalUrl = finalUrl.replace(/\/edit.*$/, '/exec');
      console.warn('Detected Script Edit URL, attempting to use /exec instead');
    }

    const fetchUrl = `${finalUrl}${finalUrl.includes('?') ? '&' : '?'}action=getAllData&_=${Date.now()}`;
    
    console.log('Fetching data from Google Script:', fetchUrl.substring(0, 50) + '...');
    
    const response = await fetch(fetchUrl, {
      method: 'GET',
      // Simplified fetch to be as permissive as possible
      redirect: 'follow',
      mode: 'cors',
    });
    
    if (!response.ok) {
      const text = await response.text();
      console.error('Server error response:', text);
      throw new Error(`Server responded with status: ${response.status}. ${text.substring(0, 100)}`);
    }
    
    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', responseText);
      throw new Error(`Fetch error: Google Script ne text return kia bajaye JSON ke. Response was: "${responseText.substring(0, 50)}..."`);
    }

    if (data && data.error) {
      throw new Error(`Script Error: ${data.error}`);
    }
    
    console.log('Data loaded successfully');
    return data;
  } catch (e: any) {
    console.error('Detailed Fetch Error:', e);
    
    if (e.message.includes('Failed to fetch') || e.name === 'TypeError' || e.message.includes('NetworkError')) {
      throw new Error(`Connection Failed: Google Script tak pohanch nahi pa rahe.
      
Mumkina Hal (Potential Solutions):
1. Google Script ka setup theek se deploy nahi hua. (Script not deployed as Web App)
2. Access "Anyone" par set hona chahiye. (Access must be set to "Anyone")
3. Browser mein Ad-Blocker (uBlock/AdBlock/AdGuard) ko OFF karen ya script.google.com ko whitelist karen.
4. App ko Incognito/Private window mein kholen.
5. Settings mein Google Sheet URL (VITE_SHEETDB_URL) ki validity check karen.`);
    }
    throw e;
  }
};

const postData = async (action: string, payload: any, sheetName: string) => {
  try {
    if (!SCRIPT_URL) {
      throw new Error('Google Sheet URL is not configured.');
    }

    let finalUrl = SCRIPT_URL.startsWith('http') ? SCRIPT_URL : `https://${SCRIPT_URL}`;
    if (finalUrl.includes('script.google.com') && finalUrl.includes('/edit')) {
      finalUrl = finalUrl.replace(/\/edit.*$/, '/exec');
    }

    const response = await fetch(finalUrl, {
      method: 'POST',
      mode: 'no-cors', 
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify({ action: action.toLowerCase(), data: payload, sheetName }),
    });
    
    // Note: with no-cors, we can't read the response body, but the action usually succeeds
    return { result: 'success' };
  } catch (e: any) {
    console.error('Post error details:', e);
    throw new Error('Failed to send data to Google Script. Please check your internet and Script deployment.');
  }
};

export const createRecord = (payload: any, sheetName: string) => postData('CREATE', payload, sheetName);
export const updateRecord = (payload: any, sheetName: string) => postData('UPDATE', payload, sheetName);
export const deleteRecord = (id: string, sheetName: string) => postData('DELETE', { id }, sheetName);
