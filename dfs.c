#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define MAX 10

int adj[MAX][MAX];
int status[MAX];
int stack[MAX];
int labels[MAX];
int top = -1;
int n;

void push(int x) {
    if (top < MAX - 1) {
        stack[++top] = x;
    }
}

int pop() {
    return stack[top--];
}

bool isEmpty() {
    return top == -1;
}

int getIndex(int value) {
    for (int i = 0; i < n; i++) {
        if (labels[i] == value) return i;
    }
    return -1;
}

void dfs(int start_idx) {
    int i, node_idx;

    for (i = 0; i < n; i++)
        status[i] = 1;

    push(start_idx);
    status[start_idx] = 2;

    printf("DFS Traversal: ");

    while (!isEmpty()) {
        node_idx = pop();
        
        if (status[node_idx] == 3) continue;

        printf("%d ", labels[node_idx]);
        status[node_idx] = 3;

        for (i = 0; i < n; i++) {
            if (adj[node_idx][i] == 1 && status[i] == 1) {
                push(i);
                status[i] = 2;
            }
        }
    }
    printf("\n");
}

int main() {
    int i, j, start_label;

    printf("Enter number of nodes: ");
    scanf("%d", &n);

    for (i = 0; i < n; i++) {
        printf("Enter label for node index %d: ", i);
        scanf("%d", &labels[i]);
    }

    printf("Enter adjacency matrix:\n");
    for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
            printf("%d -> %d : ", labels[i], labels[j]);
            scanf("%d", &adj[i][j]);
        }
    }

    printf("Enter starting node label: ");
    scanf("%d", &start_label);

    int start_idx = getIndex(start_label);
    if (start_idx != -1) {
        dfs(start_idx);
    } else {
        printf("Error: Node label %d not found!\n", start_label);
    }

    return 0;
}