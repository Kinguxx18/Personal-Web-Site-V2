import {
  siAngular,
  siClaude,
  siCss,
  siDotnet,
  siExpress,
  siGit,
  siGithub,
  siGraphql,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siPostman,
  siReact,
  siTerraform,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons'

// Brand logos available for Skill.iconSlug (the Simple Icons slug). Icons are
// imported one by one so only these end up in the bundle. Skills whose slug is
// empty or not listed here (C#, AWS and Azure are not in Simple Icons) show a
// monogram instead.
export const SKILL_ICONS: Record<string, SimpleIcon> = {
  angular: siAngular,
  claude: siClaude,
  css: siCss,
  dotnet: siDotnet,
  express: siExpress,
  git: siGit,
  github: siGithub,
  graphql: siGraphql,
  html5: siHtml5,
  javascript: siJavascript,
  nextdotjs: siNextdotjs,
  nodedotjs: siNodedotjs,
  postman: siPostman,
  react: siReact,
  terraform: siTerraform,
  typescript: siTypescript,
}
