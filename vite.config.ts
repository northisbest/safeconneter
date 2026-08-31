import 'dotenv/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

function kakaoDirectionsProxyPlugin(): Plugin {
  return {
    name: 'kakao-directions-proxy',
    configureServer(server) {
      const isRestKeyConfigured = Boolean(
        process.env.KAKAO_REST_API_KEY || '8311e0f859e7525d8a8c3bb17c3fa8ab'
      );
      console.log(`KAKAO_REST_API_KEY configured: ${isRestKeyConfigured}`);

      server.middlewares.use('/api/directions', async (req, res) => {
        try {
          const host = req.headers.host || 'localhost:3000';
          const fullUrl = new URL(req.url || '', `http://${host}`);
          const origin = fullUrl.searchParams.get('origin'); // "longitude,latitude"
          const destination = fullUrl.searchParams.get('destination'); // "longitude,latitude"
          const priority = fullUrl.searchParams.get('priority') || 'RECOMMEND';
          const summary = fullUrl.searchParams.get('summary') || 'false';

          const restApiKey = (
            process.env.KAKAO_REST_API_KEY ||
            '8311e0f859e7525d8a8c3bb17c3fa8ab'
          ).trim();

          // Server request logging (never output raw API key)
          console.log('=== Kakao Mobility Server Request ===');
          console.log('Endpoint: https://apis-navi.kakaomobility.com/v1/directions');
          console.log(`Origin: ${origin}`);
          console.log(`Destination: ${destination}`);
          console.log(`REST API Key configured: ${Boolean(restApiKey)}`);
          console.log(`Authorization header configured: ${Boolean(restApiKey)}`);

          if (!restApiKey) {
            res.statusCode = 401;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                code: 401,
                msg: 'KAKAO_REST_API_KEY 환경변수가 설정되지 않았습니다.',
              })
            );
            return;
          }

          if (!origin || !destination) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                code: 400,
                msg: '출발지(origin)와 목적지(destination) 경도,위도 좌표가 필요합니다.',
              })
            );
            return;
          }

          // Exact Kakao Mobility Car Directions Endpoint:
          // https://apis-navi.kakaomobility.com/v1/directions?origin={lng},{lat}&destination={lng},{lat}&priority={priority}&summary={summary}
          const kakaoNaviUrl = `https://apis-navi.kakaomobility.com/v1/directions?origin=${encodeURIComponent(
            origin
          )}&destination=${encodeURIComponent(destination)}&priority=${priority}&summary=${summary}`;

          const kakaoResponse = await fetch(kakaoNaviUrl, {
            method: 'GET',
            headers: {
              'Authorization': `KakaoAK ${restApiKey}`,
              'Content-Type': 'application/json',
            },
          });

          const data = await kakaoResponse.json();

          if (!kakaoResponse.ok || (data.routes && data.routes[0]?.result_code !== 0)) {
            console.error(
              'Kakao Mobility API Error',
              kakaoResponse.status,
              data
            );
          } else {
            console.log(
              `[Kakao Mobility Server Success] Routes found: ${data.routes?.length}, Distance: ${data.routes?.[0]?.summary?.distance}m`
            );
          }

          res.statusCode = kakaoResponse.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        } catch (err: any) {
          console.error('Kakao Mobility Proxy Exception:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              code: 500,
              msg: err?.message || '카카오 모빌리티 서버 통신 오류',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), kakaoDirectionsProxyPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
