(function () {
'use strict';
let client = null, currentUser = null, authMode = 'login', saveQueue = Promise.resolve();
function isConfigured() {
 const c = window.ASO_SUPABASE_CONFIG || {};
 return !!(window.supabase && c.url && c.publishableKey && c.publishableKey !== 'COLE_A_CHAVE_PUBLICAVEL_DO_SUPABASE_AQUI');
}
function feedback(message, error) {
 const el = document.getElementById('authFeedback');
 if (el) { el.textContent = message || ''; el.style.color = error ? '#b42318' : '#176b55'; }
}
function showGate() { const el=document.getElementById('authGate'); if(el) el.style.display='flex'; }
function hideGate() { const el=document.getElementById('authGate'); if(el) el.style.display='none'; }
async function initialize() {
 if (!isConfigured()) return {configured:false,user:null};
 const c=window.ASO_SUPABASE_CONFIG;
 client=window.supabase.createClient(c.url,c.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {data,error}=await client.auth.getSession();
 if(error) throw error;
 currentUser=data.session ? data.session.user : null;
 client.auth.onAuthStateChange((event,session)=>{currentUser=session?session.user:null;if(event==='SIGNED_OUT')showGate();});
 return {configured:true,user:currentUser};
}
async function submitAuth(event) {
 event.preventDefault();
 if(!client) return feedback('Integração Supabase ainda não configurada.',true);
 const email=document.getElementById('authEmail').value.trim();
 const password=document.getElementById('authPassword').value;
 const button=document.getElementById('authSubmit'); button.disabled=true;
 try {
  if(authMode==='signup') {
   const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}});
   if(error) throw error;
   if(data.session){feedback('Conta criada. Preparando ambiente...',false);window.location.reload();}
   else feedback('Cadastro iniciado. Confirme seu e-mail e depois entre no sistema.',false);
  } else {
   const {error}=await client.auth.signInWithPassword({email,password});
   if(error) throw error;
   window.location.reload();
  }
 } catch(e){feedback(e.message||'Falha na autenticação.',true);}
 finally{button.disabled=false;}
}
function toggleAuthMode(){
 authMode=authMode==='login'?'signup':'login';
 document.getElementById('authSubmit').textContent=authMode==='signup'?'Criar conta':'Entrar';
 document.getElementById('authModeButton').textContent=authMode==='signup'?'Já tenho uma conta':'Criar nova conta';
 document.getElementById('authPassword').autocomplete=authMode==='signup'?'new-password':'current-password';
 feedback(authMode==='signup'?'Informe um e-mail válido e uma senha com pelo menos 8 caracteres.':'',false);
}
async function sendPasswordReset(){
 if(!client)return feedback('Integração Supabase ainda não configurada.',true);
 const email=document.getElementById('authEmail').value.trim();
 if(!email)return feedback('Informe seu e-mail para receber o link de recuperação.',true);
 try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});if(error)throw error;feedback('Se o e-mail estiver cadastrado, você receberá as instruções de recuperação.',false);}
 catch(e){feedback(e.message||'Falha ao solicitar recuperação.',true);}
}
async function signOut(){
 if(!client)return;
 const {error}=await client.auth.signOut();
 if(error){if(typeof showMessage==='function')showMessage(error.message,'error');return;}
 window.location.reload();
}
async function loadWorkspace(){
 if(!client||!currentUser)return null;
 const {data,error}=await client.from('aso_workspaces').select('company_data,employees,positions,sectors').eq('owner_user_id',currentUser.id).maybeSingle();
 if(error)throw error;
 localStorage.setItem('asoCloudOwnerUserId', currentUser.id);
 return data;
}
async function deleteWorkspace(){
 if(!client||!currentUser)return;
 const {error}=await client.from('aso_workspaces').delete().eq('owner_user_id',currentUser.id);
 if(error)throw error;
}
function saveWorkspace(snapshot){
 if(!client||!currentUser)return Promise.resolve();
 const payload={owner_user_id:currentUser.id,company_data:snapshot.companyData||{},employees:snapshot.employees||[],positions:snapshot.positions||[],sectors:snapshot.sectors||[]};
 saveQueue=saveQueue.then(async()=>{const {error}=await client.from('aso_workspaces').upsert(payload,{onConflict:'owner_user_id'});if(error)throw error;})
 .catch(e=>{console.error('Falha ao sincronizar ASO Manager:',e);if(typeof showMessage==='function')showMessage('Dados mantidos neste dispositivo, mas a sincronização na nuvem falhou. Verifique a conexão e a configuração do Supabase.','warning');});
 return saveQueue;
}
window.asoCloud={initialize,submitAuth,toggleAuthMode,sendPasswordReset,signOut,loadWorkspace,saveWorkspace,deleteWorkspace,showGate,hideGate,setFeedback:feedback,isAuthenticated:()=>!!currentUser};
})();