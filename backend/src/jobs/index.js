/**
 * Background / scheduled jobs registry.
 * Job implementations will be added with business modules.
 * Example: cron-based email digests, cleanup tasks, report generation.
 */

export const jobs = {
  // register: 'job-name' -> handler
};

export const registerJob = (name, handler) => {
  jobs[name] = handler;
};

export const runJob = async (name, ...args) => {
  if (!jobs[name]) {
    throw new Error(`Job "${name}" is not registered`);
  }
  return jobs[name](...args);
};

export default { jobs, registerJob, runJob };
