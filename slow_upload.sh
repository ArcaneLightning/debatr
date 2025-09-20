#!/bin/bash

# Make sure you're in your project root
dir="$(dirname "$0")"
cd "$dir"

# Start the ssh-agent if not already running
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Loop through all files and directories (excluding .git, . and ..)
for item in * .[^.]*; do
  # Skip .git and . and ..
  if [[ "$item" == ".git" || "$item" == "." || "$item" == ".." ]]; then
    continue
  fi

  # Check if already tracked/committed
  if git ls-files --error-unmatch "$item" > /dev/null 2>&1; then
    echo "$item already committed, skipping."
    continue
  fi

  git add "$item"
  git commit -m "Add $item"
  git push origin main

  # Optional: sleep for a few seconds between pushes to slow down
  sleep 2
done 