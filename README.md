# Waypoint

A terrain editor with A* and Dijkstra search. Open index.html offline. Use Node 20+ and run `node --test test.cjs` for seven tests, including exhaustive comparison against independent distance relaxation on 2,187 small maps.

## Try it

Play the initial map and switch algorithms. Both give cost 26. A* expands 35 cells and Dijkstra expands 112. The counters describe the full search. The slider replays the expansion order and displays the path at the last step.

Paste this map in Map text and choose Apply map.

```text
S5G
...
```

The four-step detour costs 4. Moving directly across the marsh costs 6. Replace the bottom row with three walls and compare again. Use the brush to edit tiles or move endpoints. Moving an endpoint turns its previous tile into road. Applying a brush discards unapplied text edits.

## Design

Movement is orthogonal. Entering marsh costs 5 and entering any other traversable tile costs 1. A wall blocks entry. The starting cell costs zero. Dijkstra selects the smallest tentative distance. A* adds Manhattan distance, a consistent lower bound since each move costs at least one. Ties favor greater distance already traveled, then insertion order. Parent links reconstruct an optimal path. Blocked goals export a null cost.

The frontier uses a linear scan for readability, giving O(V² + E) worst-case time and O(V) memory on this grid. The UI limits maps to 24 columns and 20 rows. Coordinates in the JSON path and visit order are zero-based row-major indexes. Divide by width and round down to find the row. The remainder gives the column.
