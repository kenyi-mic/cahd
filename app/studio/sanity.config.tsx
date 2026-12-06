import {defineConfig, type LogoProps} from 'sanity'
import {structureTool} from 'sanity/structure'
import {sections,schemaTypes} from './schema'
import './studio.css'

const projectId=process.env.SANITY_STUDIO_PROJECT_ID
const dataset=process.env.SANITY_STUDIO_DATASET
if(!projectId || !dataset) throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET before starting CAHD Studio.')
function Brand(_:LogoProps){
  return <span className="cahd-brand"><span>CA<span>H</span>D</span> Editorial</span>
}
export default defineConfig({name:'cahd',title:'CAHD Editorial',projectId,dataset,
  studio:{components:{logo:Brand}},
  plugins:[structureTool({title:'Content library',structure:S=>S.list().title('What would you like to update?').items([
    ...sections.map(section=>S.documentTypeListItem(section.id).title(section.title)),
    S.divider(),
    S.listItem().title('Entries awaiting review').child(S.documentList().title('Entries awaiting review').filter('_type in $types && approved != true').params({types:sections.map(s=>s.id)})),
  ])})],schema:{types:schemaTypes},
})
