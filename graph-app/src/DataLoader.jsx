import { useState } from 'react';

const DataLoader = ({ onDataLoad }) => {
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          validateAndLoadData(data);
        } catch (err) {
          setError('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleJsonSubmit = () => {
    try {
      const data = JSON.parse(jsonInput);
      validateAndLoadData(data);
      setShowInput(false);
      setJsonInput('');
    } catch (err) {
      setError('Invalid JSON format');
    }
  };

  const validateAndLoadData = (data) => {
    if (!Array.isArray(data)) {
      setError('Data must be an array of nodes');
      return;
    }

    const isValid = data.every(node =>
      typeof node.name === 'string' &&
      typeof node.alternativeName === 'string' &&
      Array.isArray(node.dependencies)
    );

    if (!isValid) {
      setError('Each node must have: name (string), alternativeName (string), dependencies (array)');
      return;
    }

    setError('');
    onDataLoad(data);
  };

  const exampleData = `[
  {
    "name": "NodeA",
    "alternativeName": "AltA",
    "dependencies": [],
    "isRaw": true,
    "isPersisted": false
  },
  {
    "name": "NodeB",
    "alternativeName": "AltB",
    "dependencies": ["NodeA"],
    "isRaw": false,
    "isPersisted": true
  }
]`;

  return (
    <div style={{ marginTop: '15px' }}>
      <button
        onClick={() => setShowInput(!showInput)}
        style={{
          width: '100%',
          padding: '8px',
          fontSize: '12px',
          cursor: 'pointer',
          background: '#34a853',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          marginBottom: '10px'
        }}
      >
        {showInput ? 'Hide' : 'Load Your Data'}
      </button>

      {showInput && (
        <div>
          <div style={{ marginBottom: '10px' }}>
            <label
              htmlFor="file-upload"
              style={{
                display: 'block',
                width: '100%',
                padding: '8px',
                fontSize: '12px',
                cursor: 'pointer',
                background: '#fbbc04',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                textAlign: 'center'
              }}
            >
              Upload JSON File
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={`Paste JSON here...\n\nExample:\n${exampleData}`}
              style={{
                width: '100%',
                height: '150px',
                fontSize: '11px',
                fontFamily: 'monospace',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                resize: 'vertical'
              }}
            />
          </div>

          <button
            onClick={handleJsonSubmit}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '12px',
              cursor: 'pointer',
              background: '#4285f4',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            Load JSON
          </button>

          {error && (
            <p style={{
              color: '#ea4335',
              fontSize: '11px',
              marginTop: '8px',
              padding: '8px',
              background: '#fee',
              borderRadius: '4px'
            }}>
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DataLoader;
