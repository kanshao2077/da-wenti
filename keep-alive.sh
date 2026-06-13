#!/bin/bash
while true; do
  curl -s --max-time 5 http://localhost:5000 > /dev/null 2>&1
  sleep 240
done
