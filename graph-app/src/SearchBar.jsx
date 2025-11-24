import { useState, useEffect, useRef } from 'react';

const SearchBar = ({ nodes, onNodeSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredResults, setFilteredResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredResults([]);
      setShowDropdown(false);
      return;
    }

    const term = searchTerm.toLowerCase();
    const results = nodes.filter(node => {
      const nameMatch = node.name.toLowerCase().includes(term);
      const altNameMatch = node.alternativeName && node.alternativeName.toLowerCase().includes(term);
      return nameMatch || altNameMatch;
    });

    setFilteredResults(results);
    setShowDropdown(results.length > 0);
    setSelectedIndex(-1);
  }, [searchTerm, nodes]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNodeClick = (node) => {
    onNodeSelect(node);
    setSearchTerm('');
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown || filteredResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < filteredResults.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < filteredResults.length) {
          handleNodeClick(filteredResults[selectedIndex]);
        } else if (filteredResults.length === 1) {
          handleNodeClick(filteredResults[0]);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
      default:
        break;
    }
  };

  const highlightMatch = (text, term) => {
    if (!term) return text;

    const index = text.toLowerCase().indexOf(term.toLowerCase());
    if (index === -1) return text;

    return (
      <>
        {text.substring(0, index)}
        <strong style={{ background: '#fff59d' }}>
          {text.substring(index, index + term.length)}
        </strong>
        {text.substring(index + term.length)}
      </>
    );
  };

  const getNodeTypeColor = (node) => {
    if (node.isLeaf) return '#ea4335';
    if (node.isStored) return '#34a853';
    return '#4285f4';
  };

  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1001,
      width: '90%',
      maxWidth: '500px'
    }}>
      <div ref={searchRef} style={{ position: 'relative' }}>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search nodes by name or alternative name..."
          style={{
            width: '100%',
            padding: '12px 16px',
            fontSize: '14px',
            border: '2px solid #ddd',
            borderRadius: '8px',
            outline: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            background: 'white',
            transition: 'border-color 0.2s'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#4285f4';
            if (filteredResults.length > 0) setShowDropdown(true);
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#ddd';
          }}
        />

        {searchTerm && (
          <button
            onClick={() => {
              setSearchTerm('');
              setShowDropdown(false);
            }}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#999',
              padding: '4px 8px'
            }}
          >
            ×
          </button>
        )}
      </div>

      {showDropdown && filteredResults.length > 0 && (
        <div
          ref={dropdownRef}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            maxHeight: '300px',
            overflowY: 'auto',
            zIndex: 1002
          }}
        >
          {filteredResults.map((node, index) => (
            <div
              key={node.id}
              onClick={() => handleNodeClick(node)}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                background: index === selectedIndex ? '#f0f0f0' : 'white',
                borderBottom: index < filteredResults.length - 1 ? '1px solid #eee' : 'none',
                transition: 'background 0.15s'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#f0f0f0';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = index === selectedIndex ? '#f0f0f0' : 'white';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: getNodeTypeColor(node),
                    flexShrink: 0
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: '500', color: '#333' }}>
                    {highlightMatch(node.name, searchTerm)}
                  </div>
                  {node.alternativeName && node.alternativeName !== node.name && (
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                      {highlightMatch(node.alternativeName, searchTerm)}
                    </div>
                  )}
                  {node.type && (
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '3px', fontFamily: 'monospace' }}>
                      {node.type}
                    </div>
                  )}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#999',
                  background: '#f5f5f5',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  flexShrink: 0
                }}>
                  {node.isLeaf ? 'Leaf' : node.isStored ? 'Stored' : 'Computed'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDropdown && filteredResults.length === 0 && searchTerm && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            padding: '16px',
            textAlign: 'center',
            color: '#999',
            fontSize: '14px'
          }}
        >
          No nodes found matching "{searchTerm}"
        </div>
      )}
    </div>
  );
};

export default SearchBar;
