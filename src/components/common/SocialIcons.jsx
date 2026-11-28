import { profile } from '../../data/profile';
import { GithubIcon, LinkedinIcon } from './Icons';
import { Magnetic } from './Magnetic';

const socials = [
  { href: profile.github, label: 'GitHub', Icon: GithubIcon },
  { href: profile.linkedin, label: 'LinkedIn', Icon: LinkedinIcon },
];

export const SocialIcons = ({ className = '', magnetic = false }) => (
  <div className={`flex gap-3 ${className}`}>
    {socials.map(({ href, label, Icon }) => {
      const link = (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="icon-btn">
          <Icon className="h-[18px] w-[18px]" />
        </a>
      );
      return magnetic ? (
        <Magnetic key={label} strength={0.4}>
          {link}
        </Magnetic>
      ) : (
        <span key={label}>{link}</span>
      );
    })}
  </div>
);
