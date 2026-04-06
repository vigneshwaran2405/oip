import React from "react";

// utility to map an errorType string to a CSS severity class
const getSeverityClass = (type) => {
  if (!type) return "";
  switch (type.toLowerCase()) {
    case "critical":
    case "error":
      return "critical";
    case "warning":
      return "warning";
    case "info":
    case "information":
      return "info";
    default:
      return "";
  }
};

function ErrorTable({ errors }) {

  return (

    <div className="table-container">

      <h2>Error Logs</h2>

      <table>

        <thead>

          <tr>
            <th>Timestamp</th>
            <th>User</th>
            <th>Component</th>
            <th>Error Type</th>
            <th>Message</th>
          </tr>

        </thead>

        <tbody>

          {errors.map((err, index) => {
            const sev = getSeverityClass(err.errorType);
            return (
              <tr key={index} className={`error-row ${sev}`}>
                <td>{new Date(err.time).toLocaleString()}</td>
                <td>{err.user}</td>
                <td>{err.component}</td>
                <td className={`error-type ${sev}`}>{err.errorType}</td>
                <td>{err.message}</td>
              </tr>
            );
          })}

        </tbody>

      </table>

    </div>

  );

}

export default ErrorTable;