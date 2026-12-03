import {createServer} from 'node:http';
import providers from '../api/auth/providers.js';
import authorize from '../api/auth/naver/authorize.js';
import callback from '../api/auth/naver/callback.js';
import token from '../api/auth/naver/token.js';
import userinfo from '../api/auth/naver/userinfo.js';

const routes = new Map([
  ['/api/auth/providers', providers],
  ['/api/auth/naver/authorize', authorize],
  ['/api/auth/naver/callback', callback],
  ['/api/auth/naver/token', token],
  ['/api/auth/naver/userinfo', userinfo],
]);

createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    const handler = routes.get(pathname);
    if (handler) {
      await handler(request, response);
      return;
    }
    response.writeHead(404, {'Content-Type': 'application/json'});
    response.end(JSON.stringify({error: 'not_found'}));
  } catch {
    if (response.headersSent) {
      response.destroy();
      return;
    }
    response.writeHead(500, {'Content-Type': 'application/json'});
    response.end(JSON.stringify({error: 'internal_server_error'}));
  }
}).listen(8787, '127.0.0.1', () => {
  console.log('IndieTest API listening on http://127.0.0.1:8787');
});
