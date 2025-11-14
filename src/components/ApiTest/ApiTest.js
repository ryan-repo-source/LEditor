import React, { useState } from 'react';
import { testApiConnection, testApiEndpoints } from '../../utils/apiTest';
import './ApiTest.css';

const ApiTest = () => {
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const runTests = async () => {
    setIsLoading(true);
    try {
      const connectionTest = await testApiConnection();
      const endpointTests = await testApiEndpoints();
      
      setTestResults({
        connection: connectionTest,
        endpoints: endpointTests
      });
    } catch (error) {
      setTestResults({
        error: error.message
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="api-test">
      <h3>API Integration Test</h3>
      <button onClick={runTests} disabled={isLoading}>
        {isLoading ? 'Testing...' : 'Run API Tests'}
      </button>
      
      {testResults && (
        <div className="test-results">
          {testResults.error ? (
            <div className="error">
              <h4>Test Failed</h4>
              <p>{testResults.error}</p>
            </div>
          ) : (
            <>
              <div className="connection-test">
                <h4>Connection Test</h4>
                <p>Status: {testResults.connection.success ? '✅ Connected' : '❌ Failed'}</p>
                {testResults.connection.success && (
                  <>
                    <p>Templates: {testResults.connection.templateCount}</p>
                    <p>Local Templates: {testResults.connection.localTemplateCount}</p>
                  </>
                )}
              </div>
              
              <div className="endpoint-tests">
                <h4>Endpoint Tests</h4>
                {Object.entries(testResults.endpoints).map(([endpoint, status]) => (
                  <p key={endpoint}>
                    <strong>{endpoint}:</strong> {status}
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ApiTest;