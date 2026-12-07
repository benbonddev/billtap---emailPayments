#!/usr/bin/env python3
"""Render a three-field reviewer request; reject caller commentary and method overrides."""
import json
from pathlib import PurePosixPath
import sys


def path(value, label):
    if not isinstance(value, str) or not value.strip() or any(c in value for c in '\r\n'):
        raise ValueError(f'{label} must be nonempty, single-line text')
    if not PurePosixPath(value).is_absolute():
        raise ValueError(f'{label} must be absolute')
    return value


def paths(value, label):
    if not isinstance(value, list) or not value:
        raise ValueError(f'{label} must be a nonempty list of paths')
    return [path(item, label) for item in value]


def render(payload):
    if not isinstance(payload, dict) or set(payload) != {'skill', 'target', 'result'}:
        raise ValueError('request accepts exactly skill, target and result')
    skill = path(payload['skill'], 'skill')
    if PurePosixPath(skill).name != 'SKILL.md':
        raise ValueError('skill must name SKILL.md')
    target = payload['target']
    if isinstance(target, dict):
        if set(target) - {'files'} != {'repository', 'baseline', 'candidate'}:
            raise ValueError('code target accepts repository, baseline, candidate and optional files')
        target = dict(target)
        target['repository'] = path(target['repository'], 'repository')
        for key in ('baseline', 'candidate'):
            value = target[key]
            if not isinstance(value, str) or not value.strip() or any(c in value for c in '\r\n'):
                raise ValueError(f'{key} must identify a snapshot, revision or working tree')
        if 'files' in target:
            target['files'] = paths(target['files'], 'files')
    else:
        target = paths(target, 'target')
    result = payload['result']
    if result != 'return':
        result = path(result, 'result')
    return '\n'.join(f'{key}: {json.dumps(value, ensure_ascii=False)}' for key, value in (
        ('Skill', skill), ('Target', target), ('Result', result)))


if __name__ == '__main__':
    try:
        print(render(json.load(sys.stdin)))
    except (ValueError, TypeError) as error:
        print(f'Invalid reviewer request: {error}', file=sys.stderr)
        sys.exit(2)
