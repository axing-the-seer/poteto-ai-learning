import type { APIRoute } from 'astro';
import sources from '../data/sources.json';
import release from '../data/release.json';
export const GET:APIRoute=()=>new Response(JSON.stringify({contentVersion:import.meta.env.PUBLIC_CONTENT_VERSION||null,publishedAt:import.meta.env.PUBLIC_PUBLISHED_AT||null,count:sources.length,changelog:release.changelog}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
