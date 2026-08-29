const KEY='comptagest_v1_transactions';
let data=JSON.parse(localStorage.getItem(KEY)||'[]');

const $=id=>document.getElementById(id);
$('date').value=new Date().toISOString().slice(0,10);

function money(n){return new Intl.NumberFormat('fr-FR').format(n)+' F CFP'}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function render(){
  const income=data.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0);
  const expense=data.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);
  $('totalIncome').textContent=money(income);
  $('totalExpense').textContent=money(expense);
  $('balance').textContent=money(income-expense);
  $('transactionCount').textContent=data.length;
  $('empty').style.display=data.length?'none':'block';
  $('transactions').innerHTML=data.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`
    <tr>
      <td>${x.date}</td>
      <td class="${x.type}">${x.type==='income'?'Recette':'Dépense'}</td>
      <td>${escapeHtml(x.label)}</td>
      <td>${escapeHtml(x.category)}</td>
      <td class="${x.type}">${x.type==='income'?'+':'-'} ${money(x.amount)}</td>
      <td><button class="delete" onclick="removeTx('${x.id}')">Supprimer</button></td>
    </tr>`).join('');
}
function escapeHtml(s){return s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
$('transactionForm').addEventListener('submit',e=>{
  e.preventDefault();
  data.push({id:crypto.randomUUID(),type:$('type').value,label:$('label').value.trim(),amount:Number($('amount').value),date:$('date').value,category:$('category').value.trim()});
  save();render();e.target.reset();$('date').value=new Date().toISOString().slice(0,10);
});
window.removeTx=id=>{data=data.filter(x=>x.id!==id);save();render()};
$('clearAll').addEventListener('click',()=>{if(confirm('Effacer toutes les opérations ?')){data=[];save();render()}});
$('ask').addEventListener('click',()=>{
  const q=$('question').value.toLowerCase();
  const income=data.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0);
  const expense=data.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);
  let a;
  if(q.includes('dépens')||q.includes('depens')) a=`Tu as enregistré ${money(expense)} de dépenses.`;
  else if(q.includes('recette')||q.includes('revenu')||q.includes('chiffre')) a=`Tu as enregistré ${money(income)} de recettes.`;
  else if(q.includes('solde')||q.includes('résultat')||q.includes('resultat')) a=`Ton solde actuel est de ${money(income-expense)}.`;
  else a=`Résumé : ${money(income)} de recettes, ${money(expense)} de dépenses, soit ${money(income-expense)} de solde.`;
  $('answer').textContent=a;
});
render();
