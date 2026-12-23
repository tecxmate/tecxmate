/**
 * For about a minute after a deploy, Cloudflare can answer a page from one version and its CSS from the other, where
 * that file does not exist: the page then shows with no styling. This runs in <head> before anything else and loads
 * the page again when that happens, at most 3 times in a minute, so a real outage never reloads in a loop.
 * Next.js puts the stylesheets above this script, so their error can fire before it listens: on load it also looks for
 * a stylesheet with no rules, which is what a missing file leaves behind.
 * (app/error.tsx does the same for a script that is missing later.)
 */
export const STALE_BUILD_RELOAD = `(function(){
var K="tecxmate:css-reload",done=false;
function again(){if(done)return;done=true;try{
var now=Date.now(),t=JSON.parse(sessionStorage.getItem(K)||"[]").filter(function(x){return now-x<60000});
if(t.length>=3)return;t.push(now);sessionStorage.setItem(K,JSON.stringify(t));
setTimeout(function(){location.reload()},400*t.length*t.length)}catch(e){}}
function ours(u){return typeof u==="string"&&u.indexOf("/_next/static/")>-1}
addEventListener("error",function(e){var n=e.target;if(n&&n.tagName==="LINK"&&n.rel==="stylesheet"&&ours(n.href))again()},true);
function empty(s){try{return !s||!s.cssRules.length}catch(e){return false}}
function check(){var l=document.querySelectorAll('link[rel="stylesheet"]');for(var i=0;i<l.length;i++)if(ours(l[i].href)&&empty(l[i].sheet))return again()}
addEventListener("load",check)})()`
