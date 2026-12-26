const checks = {
  Database: ['Check database connection pool and active connections', 'Look for slow queries and missing indexes', 'Verify storage space and replica health'],
  API: ['Check API error rate and recent 5xx responses', 'Verify upstream service health and timeouts', 'Inspect request payloads and rate limits'],
  Deployment: ['Compare the failing release with the previous version', 'Check deployment logs and failed health checks', 'Prepare rollback if error rate keeps rising'],
  Network: ['Check DNS resolution and load balancer health', 'Verify firewall and security group rules', 'Test latency between services'],
  Security: ['Review recent login and permission changes', 'Check audit logs for unusual access', 'Rotate exposed credentials if needed'],
  Performance: ['Check CPU, memory and response time graphs', 'Find the slowest endpoint or query', 'Verify cache hit rate'],
  Other: ['Reproduce the issue and note exact time', 'Check service logs around that time', 'Confirm impact and affected users']
};

function suggestedChecks(category) {
  return checks[category] || checks.Other;
}

module.exports = suggestedChecks;
