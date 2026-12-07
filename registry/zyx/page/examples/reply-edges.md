Each case below is something a renderer must survive.

```kilo
{"type": "timeline", "items": ["a block type no renderer knows yet"]}
```

```kilo
{"type": "table", "columns": ["broken"
```

```kilo
["an array, not a block"]
```

A kilo fence inside a Markdown example stays text:

````md
```kilo
{"type": "card", "title": "not a block"}
```
````

```kilo
{"type": "card", "title": "An unclosed fence runs to the end"}
