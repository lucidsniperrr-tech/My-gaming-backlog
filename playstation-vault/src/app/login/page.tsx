"use client";
import { useEffect, useState } from "react";
import { createClient as createVerifier } from '@supabase/supabase-js';
import { createClient } from "@/lib/supabase/client";
export default function Login() {
 const [email,setEmail]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");

 const [checking,setChecking]=useState(false);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL || '';
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
 const configError=!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url) ? 'Check the Supabase project URL in Vercel. Use the HTTPS project address without an API path.' : !key || key.startsWith('sb_secret_') ? 'Check the Supabase public key in Vercel.' : '';
 const [restoring,setRestoring]=useState(true);
 useEffect(()=>{
  if(configError){setRestoring(false);return}
  const auth=createClient().auth;let active=true;
  function resume(){if(!active||document.hidden)return;void auth.getSession().then(({data,error})=>{if(!active)return;if(data.session){location.replace('/#library');return}if(error)setMessage('Could not restore your session. Check your connection and reopen Vault.');setRestoring(false)}).catch(()=>{if(active)setRestoring(false)})}
  const {data:{subscription}}=auth.onAuthStateChange((event,session)=>{if(active&&session&&event==='SIGNED_IN')location.replace('/#library')});
  resume();window.addEventListener('pageshow',resume);window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume);
  return()=>{active=false;subscription.unsubscribe();window.removeEventListener('pageshow',resume);window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)}
 },[configError]);
 async function check(){
   if(configError){setMessage(configError);return;}
   setChecking(true);setMessage('Checking sign-in…');
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),10000);
   try{
     const res=await fetch(new URL('/auth/v1/settings',url),{headers:{apikey:key},redirect:'error',cache:'no-store',signal:controller.signal});
     if(!res.ok){setMessage([401,403].includes(res.status)?'Access denied. Check that the public key matches the Supabase project.':'Sign-in service returned HTTP '+res.status+'. Check the Supabase project status.');return;}
     const data=await res.json();
     setMessage(data.external?.email===true ? 'Connected to Supabase. Email sign-in is enabled.'+(data.disable_signup?' Only existing accounts can sign in.':'') : 'Check email sign-in settings in Supabase.');
   }catch{setMessage('Can’t reach Supabase. Check the project status and URL, or try another network.');}
   finally{clearTimeout(timer);setChecking(false);}
 }
 const [step,setStep]=useState(false),[code,setCode]=useState(''),[wait,setWait]=useState(0);
 useEffect(()=>{
  const tick=()=>{try{setWait(Math.max(0,Math.ceil((Number(sessionStorage.getItem('vault.retryAt')||0)-Date.now())/1000)))}catch{}}
  tick();const id=setInterval(tick,1000);return()=>clearInterval(id)
 },[]);
 function cool(){setWait(60);try{sessionStorage.setItem('vault.retryAt',String(Date.now()+60000))}catch{}}
 const [useLink,setUseLink]=useState(true),[linkText,setLinkText]=useState('');
 function readLink(input:string){
  try{
   const parsed=new URL(input.trim());
   if(parsed.protocol!=='https:'||parsed.origin!==new URL(url).origin||parsed.username||parsed.password||parsed.pathname!=='/auth/v1/verify')return '';
   const query=parsed.searchParams;
   if(query.getAll('token').length!==1||query.getAll('type').length!==1||!['email','magiclink','signup'].includes(query.get('type')||''))return '';
   const hash=query.get('token')||'';
   return /^[A-Za-z0-9_-]{32,256}$/.test(hash)?hash:'';
  }catch{return ''}
 }
 async function submit(verify:boolean){
  if(restoring||busy||checking||(!verify&&wait>0))return;
  if(configError){setMessage(configError);return}
  const address=email.trim();if(!address)return;
  const hash=verify&&useLink?readLink(linkText):'';
  if(verify&&useLink&&!hash){setMessage('Copy the original Sign in link from your Vault email. Browser addresses and forwarded tracking links won’t work.');return}
  if(verify&&!useLink&&code.length!==8){setMessage('Enter all eight digits.');return}
  setBusy(true);setMessage('');
  try{
   const auth=createClient().auth;
   const current=await auth.getSession();
   if(current.data.session){location.replace('/#library');return}
   if(current.error){setMessage('Reconnect and try again.');return}
   if(verify&&useLink){
    // Only send the hash to the configured Supabase project. Never navigate to the pasted URL.
    const isolated=createVerifier(url,key,{auth:{storageKey:'vault-verify',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const {data,error}=await isolated.auth.verifyOtp({token_hash:hash,type:'email'});
    if(error||!data.session){setMessage(error?.status===429?'Too many attempts. Wait and try again.':error?.status===0?'Check your connection and try again.':'This link may have expired or already been opened. Request a fresh email and copy the link without opening it.');return}
    setLinkText('');
    if(data.user?.email?.toLowerCase()!==address.toLowerCase()){
     await isolated.auth.signOut({scope:'local'});setMessage('The link belongs to another email. Check the address and request a fresh link.');return
    }
    const {access_token,refresh_token}=data.session;
    const saved=await auth.setSession({access_token,refresh_token});
    if(saved.error||!saved.data.session){setMessage('Could not save this sign-in. Check your connection and request a fresh link.');return}
    location.replace('/#library');return
   }
   if(verify){
    const {data,error}=await auth.verifyOtp({email:address,token:code,type:'email'});
    if(error||!data.session){setMessage(error?.status===429?'Too many attempts. Wait before trying again.':error?.status===0?'Check your connection and try again.':'That code is invalid or expired. Check the newest email and try again.');return}
    setCode('');location.replace('/#library');return
   }
   const {error}=await auth.signInWithOtp({email:address,options:{emailRedirectTo:location.origin+'/auth/callback'}});
   if(error){if(error.status===429||/rate limit/i.test(error.message)){cool();setMessage('Email limit reached. Check your inbox first. You may need to wait up to an hour before requesting another email.')}else setMessage('Could not send the email. Check your address and connection.');return}
   cool();setEmail(address);setStep(true);setCode('');setUseLink(true);setLinkText('');setMessage('')
  }catch{setMessage('Check your connection and try again.')}finally{setBusy(false)}
 }
 const locked=busy||checking||restoring;
 const muted={background:'transparent',color:'inherit',border:'1px solid #7898bd',minHeight:44};
 return <main className="login"><div className="loginbox"><div className="brandmark">P</div><p className="eyebrow">PLAYSTATION VAULT</p>
 <h1>{step?<>Check your<br/><span>email.</span></>:<>Your games.<br/><span>Your universe.</span></>}</h1>
 <p className="sub" style={{overflowWrap:'anywhere'}}>{restoring?'Checking your saved sign-in…':step?<>{useLink?<>In the email to <strong>{email}</strong>, press and hold <strong>Sign in</strong>, choose <strong>Copy Link</strong>, then paste it below. Don’t open it first or share it.</>:<>Enter the eight-digit code for <strong>{email}</strong>.</>}</>:'On iPhone, copy the email link back into this app to stay signed in here.'}</p>
 <form onSubmit={e=>{e.preventDefault();void submit(step)}}>
 {!step?<><label htmlFor="email">Email address</label><input key="mail" id="email" type="email" autoComplete="email" autoCapitalize="none" required disabled={busy} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" style={{fontSize:16}}/>
 <button disabled={locked||wait>0}>{busy?'Sending…':wait?'Send again in '+wait+'s':'Send sign-in email →'}</button>
 <button type="button" disabled={locked} style={muted} onClick={e=>{if(e.currentTarget.form?.reportValidity()){setEmail(email.trim());setStep(true);setMessage('')}}}>I have a link or code</button>
 <button type="button" disabled={locked} style={{...muted,border:'none'}} onClick={check}>Check connection</button></>:<>
 {useLink?<><label htmlFor="vaultlink">Sign-in link</label><input id="vaultlink" key="vaultlink" type="text" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={4096} placeholder="Paste your sign-in link" style={{fontSize:16,WebkitTextSecurity:'disc'} as React.CSSProperties} disabled={busy} value={linkText} onChange={e=>{setLinkText(e.target.value);setMessage('')}}/></>:<> <label htmlFor="otp">Verification code</label><input key="otp" id="otp" autoFocus autoComplete="one-time-code" inputMode="numeric" type="text" required pattern="[0-9]{8}" placeholder="00000000" style={{fontSize:24,textAlign:'center',letterSpacing:'.22em',fontVariantNumeric:'tabular-nums'}} disabled={busy} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,8))}/>
 </>}
 <button disabled={locked||(useLink?!linkText.trim():code.length!==8)}>{busy?'Please wait…':'Verify and sign in →'}</button>
 {message&&<p role="status" className="notice">{message}</p>}
 <button type="button" style={muted} disabled={locked} onClick={()=>{setUseLink(!useLink);setLinkText('');setCode('');setMessage('')}}>{useLink?'Use an eight-digit code':'Paste a sign-in link'}</button>
 <button type="button" style={muted} disabled={locked||wait>0} onClick={()=>void submit(false)}>{wait?'Resend in '+wait+'s':'Resend email'}</button>
 <button type="button" style={{...muted,border:'none'}} disabled={locked} onClick={()=>{setCode('');setLinkText('');setUseLink(true);setStep(false);setMessage('')}}>Change email</button></>}
 </form>{!step&&message&&<p role="status" className="notice">{message}</p>}<a href="/">← Back to vault</a></div></main>
}
