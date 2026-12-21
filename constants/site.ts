type SiteConfig={email:string;phone:string;socials:{label:string;href:string}[]};
export const SITE_CONFIG:SiteConfig={
  email:'',
  phone:'',
  socials:[{label:'Instagram',href:'https://www.instagram.com/qboldofficial/'},{label:'YouTube',href:'https://www.youtube.com/@Q-Bold'}],
};
export const navItems=[['Home','home'],['About','about'],['Services','services'],['Work','work'],['Contact','contact']]as const;
