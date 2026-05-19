const TABS_CONFIG = {
  'students': ['id', 'rollNo', 'name', 'gender', 'fatherName', 'dob', 'address', 'Coursename', 'classType', 'admissionDate', 'photo', 'contactPerson', 'relationship', 'contactNumber', 'password', 'Admission status', 'status', 'studentType', 'leaveDate', 'leaveReason', 'behaviorRating', 'performanceFeedback', 'camps'],
  'fees': ['id', 'studentId', 'amount', 'date', 'time', 'month', 'Coursename', 'receivingId', 'feeType', 'status', 'paymentMethod', 'bankName', 'transactionId', 'Account #', 'remarks', 'requestedAt', 'approvedAt', 'receiptNumber'],
  'courses': ['id', 'subName', 'foreman', 'location', 'arabicName', 'Monthlyfee', 'DIscountperstage', 'DIscountamount', 'net amount'],
  'camps': ['id', 'name', 'type', 'siteManager', 'hasClassroom'],
  'attendance': ['id', 'studentId', 'date', 'status', 'approvalStatus'],
  'results': ['id', 'studentId', 'subject', 'marks', 'totalMarks', 'date'],
  'setting': ['admissionFee', 'monthlyFee', 'lastRollNumber', 'lastReceiptNumber', 'googleSheetUrl'],
  'users': ['id', 'UserID', 'password', 'role', 'Camps', 'status']
};

const TABS = Object.keys(TABS_CONFIG);

function doGet(e) {
  try {
    const action = e.parameter.action;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Create tabs if they don't exist
    const allSheets = ss.getSheets();
    const allSheetNames = allSheets.map(s => s.getName().toLowerCase());

    TABS.forEach(tab => {
      if (!allSheetNames.includes(tab.toLowerCase())) {
        try {
          const sheet = ss.insertSheet(tab);
          // Add specific headers
          sheet.appendRow(TABS_CONFIG[tab]);
          
          // Initialize setting sheet with default values
          if (tab === 'setting') {
            const defaultValue = ['1000', '500', 'ATK26001', 'Ref1001', ss.getUrl()];
            sheet.appendRow(defaultValue);
          }
        } catch (e) {
          console.warn('Could not create sheet ' + tab + ': ' + e.message);
        }
      }
    });

    if (action === 'getAllData' || !action) {
      const data = {};
      const currentSheets = ss.getSheets();
      TABS.forEach(tab => {
        let sheet = ss.getSheetByName(tab);
        if (!sheet) {
          sheet = currentSheets.find(s => s.getName().toLowerCase() === tab.toLowerCase());
        }
        data[tab] = sheet ? getSheetData(sheet) : [];
      });
      return createResponse(data);
    }
    
    if (action === 'ping') {
      return createResponse({ status: 'ok', time: new Date().toISOString() });
    }
    
    return createResponse({ error: 'Invalid action: ' + action });
  } catch (err) {
    return createResponse({ error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    const sheetNameInput = body.sheetName;
    const data = body.data;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Find sheet case-insensitively
    let sheet = ss.getSheetByName(sheetNameInput);
    if (!sheet) {
      const allSheets = ss.getSheets();
      sheet = allSheets.find(s => s.getName().toLowerCase() === sheetNameInput.toLowerCase());
    }
    
    if (!sheet) {
       return createResponse({ error: 'Sheet not found: ' + sheetNameInput });
    }

    if (action === 'create') {
      const headers = getHeaders(sheet);
      // Ensure ID exists for non-setting sheets
      if (!data.id && sheetNameInput.toLowerCase() !== 'setting') data.id = Utilities.getUuid();
      
      const row = headers.map(h => data[h] !== undefined ? data[h] : '');
      sheet.appendRow(row);
      return createResponse({ success: true, id: data.id });
    }

    if (action === 'update') {
      const rows = sheet.getDataRange().getValues();
      const headers = rows[0];
      
      // Special handling for setting tab (single row update)
      if (sheetNameInput.toLowerCase() === 'setting' || sheetNameInput.toLowerCase() === 'settings') {
         if (rows.length > 1) {
            const rowValues = headers.map(h => data[h] !== undefined ? data[h] : rows[1][headers.indexOf(h)]);
            sheet.getRange(2, 1, 1, headers.length).setValues([rowValues]);
            return createResponse({ success: true });
         } else {
            // If empty, append
            const rowValues = headers.map(h => data[h] !== undefined ? data[h] : '');
            sheet.appendRow(rowValues);
            return createResponse({ success: true });
         }
      }

      let idIndex = headers.indexOf('id');
      
      // Special handling for config tab if id not found (backward compatibility)
      if (idIndex === -1 && (sheetNameInput.toLowerCase() === 'config')) {
        idIndex = headers.indexOf('Key');
      }
      
      if (idIndex === -1) return createResponse({ error: 'ID or Key column not found' });
      
      const targetId = String(data.id || data.Key);
      
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][idIndex]) === targetId) {
          const rowValues = headers.map(h => data[h] !== undefined ? data[h] : rows[i][headers.indexOf(h)]);
          sheet.getRange(i + 1, 1, 1, headers.length).setValues([rowValues]);
          return createResponse({ success: true });
        }
      }
      return createResponse({ error: 'Record not found' });
    }

    if (action === 'delete') {
      const rows = sheet.getDataRange().getValues();
      const headers = rows[0];
      const idIndex = headers.indexOf('id');
      
      if (idIndex === -1) return createResponse({ error: 'ID column not found' });
      
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][idIndex]) === String(data.id)) {
          sheet.deleteRow(i + 1);
          return createResponse({ success: true });
        }
      }
      return createResponse({ error: 'Record not found' });
    }

    return createResponse({ error: 'Unsupported action: ' + action });
  } catch (err) {
    return createResponse({ error: err.message });
  }
}

function getHeaders(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return ['id'];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0];
}

function getSheetData(sheet) {
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return [];
  
  const headers = values[0];
  const data = [];
  
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    headers.forEach((h, j) => {
      obj[h] = values[i][j];
    });
    data.push(obj);
  }
  return data;
}

function createResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
