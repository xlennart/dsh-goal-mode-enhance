import {readFileSync,appendFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'))
if(pkg.name!=='@xlennart/dsh-goal-mode'||pkg.publishConfig?.access!=='public')throw Error('Unexpected public package identity')
if(process.env.RELEASE_TAG!==`v${pkg.version}`)throw Error('Release tag must match package version exactly')
const tagged=execFileSync('git',['rev-parse',`${process.env.RELEASE_TAG}^{}`],{encoding:'utf8'}).trim()
const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
if(tagged!==head)throw Error('Checkout is not the release commit')
const tag=pkg.version.includes('-')?'next':'latest'
const response=await fetch(`https://registry.npmjs.org/@xlennart%2fdsh-goal-mode/${tag}`)
if(response.ok){
  const current=await response.json()
  const parts=v=>v.split(/[.+-]/).slice(0,3).map(Number)
  if(tag==='latest'){
    const a=parts(pkg.version),b=parts(current.version)
    const delta=a.map((part,i)=>part-b[i]).find(value=>value!==0)??0
    if(delta<=0)throw Error(`Version ${pkg.version} does not advance npm latest ${current.version}`)
  }
}else if(response.status!==404)throw Error(`Cannot verify npm dist-tag: HTTP ${response.status}`)
if(process.env.GITHUB_ENV)appendFileSync(process.env.GITHUB_ENV,`NPM_DIST_TAG=${tag}\n`)
console.log(`${pkg.name}@${pkg.version}: ${tag}`)
