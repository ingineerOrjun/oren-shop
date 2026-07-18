import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import type { UserProfile } from "@/domain/user";
import { cn } from "@/lib/utils";

/**
 * ProfileCard — account identity header.
 *
 * Purpose: show who's signed in (avatar, name, contact, member-since) with an
 * optional action slot (e.g. Edit profile). Consumes the `UserProfile` domain type.
 *
 * Props: user · action (node). A11y: name is a heading; contact rows are plain text.
 */
export interface ProfileCardProps extends React.HTMLAttributes<HTMLDivElement> {
  user: UserProfile;
  action?: React.ReactNode;
}

const ProfileCard = React.forwardRef<HTMLDivElement, ProfileCardProps>(
  ({ user, action, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-4 rounded-xl border bg-card p-5", className)}
        {...props}
      >
        <Avatar src={user.avatarUrl} name={user.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">{user.name}</h2>
          {user.email && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
          {user.phone && <p className="text-sm text-muted-foreground">{user.phone}</p>}
          {user.memberSince && (
            <p className="mt-0.5 text-xs text-muted-foreground">Member since {user.memberSince}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  },
);
ProfileCard.displayName = "ProfileCard";

export { ProfileCard };
