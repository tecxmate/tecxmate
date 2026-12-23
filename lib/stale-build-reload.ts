/**
 * For about a minute after a deploy, Cloudflare can answer a page from one version and its CSS or scripts from the
 * other, where those files do not exist: the page then shows unstyled or half empty. This runs in <head> and loads the
 * page again when that happens, at most 4 times in 2 minutes, so a real outage never reloads in a loop.
 * Next.js puts the stylesheets above this script, so their error can fire before it listens: on load it also looks for
 * files that were answered with an error, and for a stylesheet with no rules, which is what a missing file leaves.
 * Scripts count only while the page is starting: a file missing later, when a visitor follows a link, is for Next.js
 * and app/error.tsx to handle, so the visitor still gets to the page they asked for.
 */
export const STALE_BUILD_RELOAD = `(function(){
var K="tecxmate:reload",WAIT=[500,2000,5000,10000],done=false,starting=true;
function again(){if(done)return;done=true;try{
var now=Date.now(),t=JSON.parse(sessionStorage.getItem(K)||"[]").filter(function(x){return now-x<120000});
if(t.length>=WAIT.length)return;var wait=WAIT[t.length];t.push(now);sessionStorage.setItem(K,JSON.stringify(t));
setTimeout(function(){location.reload()},wait)}catch(e){}}
function ours(u){return typeof u==="string"&&u.indexOf(location.origin+"/_next/static/")===0}
addEventListener("error",function(e){var n=e.target;if(!n||!starting)return;
if(n.tagName==="LINK"&&n.rel==="stylesheet"&&ours(n.href)||n.tagName==="SCRIPT"&&ours(n.src))again()},true);
function empty(s){try{return !s||!s.cssRules.length}catch(e){return false}}
addEventListener("load",function(){
var i,l=document.querySelectorAll('link[rel="stylesheet"]'),r=performance.getEntriesByType("resource");
for(i=0;i<l.length;i++)if(ours(l[i].href)&&empty(l[i].sheet))return again();
for(i=0;i<r.length;i++)if(r[i].responseStatus>=400&&ours(r[i].name))return again();
setTimeout(function(){starting=false},3000)})})()`
