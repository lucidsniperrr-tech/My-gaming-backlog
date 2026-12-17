"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
 const [email,setEmail]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");

 const [checking,setChecking]=useState(false);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL || '';
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
 const configError=!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url) ? 'Check the Supabase project URL in Vercel. Use the HTTPS project address without an API path.' : !key || key.startsWith('sb_secret_') ? 'Check the Supabase public key in Vercel.' : '';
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
 async function submit(e:React.FormEvent){
   e.preventDefault();if(configError){setMessage(configError);return;}
   setBusy(true);setMessage('');
   try{
     const {error}=await createClient().auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:location.origin+'/auth/callback'}});
     if(error && /fetch|network|load failed/i.test(error.message)){await check();setMessage(m=>'Sign-in request failed. '+m);return;}
     setMessage(error?error.message:'Check your inbox. Open the sign-in link in this same browser.');
   }catch{setMessage('Could not request a link. Try Check connection.');}
   finally{setBusy(false);}
 }
 return <main className="login"><div className="loginbox"><div className="brandmark">P</div><p className="eyebrow">PLAYSTATION VAULT</p><h1>Your games.<br/><span>Your universe.</span></h1><p className="sub">Sign in with a magic link to access your library from any device.</p><form onSubmit={submit}><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button disabled={busy||checking}>{busy?"Sending…":"Send sign-in link →"}</button><button type="button" disabled={busy||checking} onClick={check} style={{background:"transparent",color:"inherit",border:"1px solid #7898bd"}}>Check connection</button></form>{message&&<p role="status" className="notice">{message}</p>}<a href="/">← Back to vault</a></div></main>
}
