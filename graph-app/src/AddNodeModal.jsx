import { useState, useEffect } from 'react';

const AddNodeModal = ({ isOpen, onClose, onAdd, existingNodes }) => {
  const nodeTypes = ['string', 'integer', 'floating_point', 'boolean', 'complex'];

  const [formData, setFormData] = useState({
    name: '',
    alternativeName: '',
    dependencies: [],
    isLeaf: false,
    isStored: false,
    type: 'string'
  });
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setFormData({
        name: '',
        alternativeName: '',
        dependencies: [],
        isLeaf: false,
        isStored: false,
        type: 'string'
      });
      setErrors({});
      setSearchTerm('');
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (existingNodes.some(node => node.name === formData.name.trim())) {
      newErrors.name = 'A node with this name already exists';
    }

    if (!formData.alternativeName.trim()) {
      newErrors.alternativeName = 'Alternative name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onAdd({
        name: formData.name.trim(),
        alternativeName: formData.alternativeName.trim(),
        dependencies: formData.dependencies,
        isLeaf: formData.isLeaf,
        isStored: formData.isStored,
        type: formData.type
      });
      onClose();
    }
  };

  const toggleDependency = (nodeName) => {
    setFormData(prev => ({
      ...prev,
      dependencies: prev.dependencies.includes(nodeName)
        ? prev.dependencies.filter(d => d !== nodeName)
        : [...prev.dependencies, nodeName]
    }));
  };

  const filteredNodes = existingNodes.filter(node =>
    node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    node.alternativeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#333' }}>
          Add New Node
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Name Field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
              Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '14px',
                border: errors.name ? '2px solid #ea4335' : '1px solid #ddd',
                borderRadius: '6px',
                outline: 'none'
              }}
              placeholder="Enter node name"
            />
            {errors.name && (
              <p style={{ color: '#ea4335', fontSize: '12px', margin: '4px 0 0 0' }}>
                {errors.name}
              </p>
            )}
          </div>

          {/* Alternative Name Field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
              Alternative Name *
            </label>
            <input
              type="text"
              value={formData.alternativeName}
              onChange={(e) => setFormData(prev => ({ ...prev, alternativeName: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '14px',
                border: errors.alternativeName ? '2px solid #ea4335' : '1px solid #ddd',
                borderRadius: '6px',
                outline: 'none'
              }}
              placeholder="Enter alternative name"
            />
            {errors.alternativeName && (
              <p style={{ color: '#ea4335', fontSize: '12px', margin: '4px 0 0 0' }}>
                {errors.alternativeName}
              </p>
            )}
          </div>

          {/* Type Field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
              Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '14px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                outline: 'none',
                cursor: 'pointer',
                background: 'white'
              }}
            >
              {nodeTypes.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Checkboxes */}
          <div style={{ marginBottom: '16px', display: 'flex', gap: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isLeaf}
                onChange={(e) => setFormData(prev => ({ ...prev, isLeaf: e.target.checked }))}
                style={{ cursor: 'pointer' }}
              />
              <span>Is Leaf (no dependencies)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isStored}
                onChange={(e) => setFormData(prev => ({ ...prev, isStored: e.target.checked }))}
                style={{ cursor: 'pointer' }}
              />
              <span>Is Stored</span>
            </label>
          </div>

          {/* Dependencies */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500' }}>
              Dependencies ({formData.dependencies.length} selected)
            </label>

            {existingNodes.length > 0 ? (
              <>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search dependencies..."
                  style={{
                    width: '100%',
                    padding: '8px',
                    fontSize: '13px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    outline: 'none'
                  }}
                />
                <div style={{
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  padding: '8px'
                }}>
                  {filteredNodes.length > 0 ? (
                    filteredNodes.map(node => (
                      <label
                        key={node.name}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '8px',
                          cursor: 'pointer',
                          borderRadius: '4px',
                          background: formData.dependencies.includes(node.name) ? '#e8f5e9' : 'transparent'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.dependencies.includes(node.name)}
                          onChange={() => toggleDependency(node.name)}
                          style={{ marginRight: '10px', cursor: 'pointer' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '500' }}>{node.name}</div>
                          <div style={{ fontSize: '11px', color: '#666' }}>{node.alternativeName}</div>
                        </div>
                      </label>
                    ))
                  ) : (
                    <p style={{ textAlign: 'center', color: '#999', fontSize: '13px', margin: '16px 0' }}>
                      No nodes found
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p style={{ fontSize: '13px', color: '#666', fontStyle: 'italic' }}>
                No existing nodes available
              </p>
            )}
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                background: 'white',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                border: 'none',
                borderRadius: '6px',
                background: '#4285f4',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Add Node
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNodeModal;
