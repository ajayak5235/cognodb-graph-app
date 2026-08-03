import neo4j from 'neo4j-driver';
import { COGNODB_URI, COGNODB_USER, COGNODB_PASSWORD } from './config.js';

const driver = neo4j.driver(COGNODB_URI, neo4j.auth.basic(COGNODB_USER, COGNODB_PASSWORD), {
  disableLosslessIntegers: true,
});

export function getSession({ defaultAccessMode = 'WRITE' } = {}) {
  return driver.session({ defaultAccessMode });
}

export async function closeDriver() {
  await driver.close();
}
