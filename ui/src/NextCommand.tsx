import {useEffect, useId, useState} from 'react'
import {Check, Copy, Terminal} from 'lucide-react'
import type {NextAction} from './types'

const agents = ['Codex', 'Claude'] as const
type Agent = typeof agents[number]

export function NextCommand({action}: {action: NextAction}) {
 const id = useId()
 const [agent, setAgent] = useState<Agent>(() => {
  try {return localStorage.getItem('specview-agent') === 'Codex' ? 'Codex' : 'Claude'} catch {return 'Claude'}
 })
 const select = (name: Agent) => {
  setAgent(name)
  try {localStorage.setItem('specview-agent', name)} catch {}
 }
 const isAgent = action.target === 'agent'
 const command = isAgent && agent === 'Codex' ? action.command.replace(/^\//, '$') : action.command
 return <aside className="next-command" aria-label="Prochaine commande suggérée">
  <div className="next-command-heading">
   <Terminal size={15}/><strong>{action.label}</strong>
   {isAgent ? <div className="segmented" role="tablist" aria-label="Dans votre agent">
    {agents.map(name => <button key={name} type="button" role="tab" id={id + name}
     aria-selected={agent === name} aria-controls={id} tabIndex={agent === name ? 0 : -1}
     className={agent === name ? 'selected' : ''} onClick={() => select(name)}
     onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next = event.key === 'Home' ? 'Codex' : event.key === 'End' ? 'Claude' : name === 'Claude' ? 'Codex' : 'Claude'
      select(next)
      document.getElementById(id + next)?.focus()
     }}>{name}</button>)}
   </div> : <span>Dans le terminal</span>}
  </div>
  {isAgent ? <div role="tabpanel" id={id} aria-labelledby={id + agent}>
   <CommandRow key={agent} agent={agent} command={command}/>
  </div> : <CommandRow command={command}/>}
  <p>{action.reason}</p>
 </aside>
}

function CommandRow({agent, command}: {agent?: string, command: string}) {
 const label = agent ? `Copier la commande ${agent}` : 'Copier la commande'
 const confirmation = agent ? `Commande ${agent} copiée` : 'Commande copiée'
 const [copied, setCopied] = useState(false)
 const [error, setError] = useState('')
 useEffect(() => {
  if (!copied) return
  const timeout = setTimeout(() => setCopied(false), 2000)
  return () => clearTimeout(timeout)
 }, [copied])
 const copy = async () => {
  try {
   await navigator.clipboard.writeText(command)
   setCopied(true); setError('')
  } catch {setCopied(false); setError('Sélectionnez la commande pour la copier.')}
 }
 return <>
  <div className="next-command-copy">
   <code tabIndex={0}>{command}</code>
   <button className="icon-button" type="button" aria-label={label} title={copied ? confirmation : label} onClick={copy}>
    {copied ? <Check size={14}/> : <Copy size={14}/>}
   </button>
  </div>
  <span className="sr-only" role="status">{copied ? confirmation : ''}</span>
  {error && <p role="status">{error}</p>}
 </>
}
