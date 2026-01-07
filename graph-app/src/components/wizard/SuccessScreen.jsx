import './SuccessScreen.css';

function SuccessScreen({ apiResponse, onStartOver }) {
  return (
    <div className="success-container">
      <div className="success-icon">✓</div>
      <h3>Configuration Submitted Successfully!</h3>
      <p>Your ML model configuration has been submitted to the service.</p>

      {apiResponse && (
        <div className="response-details">
          {apiResponse.message && (
            <div className="response-field">
              <strong>Message:</strong> {apiResponse.message}
            </div>
          )}
          {apiResponse.jobId && (
            <div className="response-field">
              <strong>Job ID:</strong>{' '}
              <code>{apiResponse.jobId}</code>
            </div>
          )}
          {apiResponse.timestamp && (
            <div className="response-field">
              <strong>Timestamp:</strong> {new Date(apiResponse.timestamp).toLocaleString()}
            </div>
          )}
          {apiResponse.status && (
            <div className="response-field">
              <strong>Status:</strong>{' '}
              <span className="status-badge">{apiResponse.status}</span>
            </div>
          )}
        </div>
      )}

      <button onClick={onStartOver} className="btn-start-over">
        Start Over - Configure Another Model
      </button>
    </div>
  );
}

export default SuccessScreen;
