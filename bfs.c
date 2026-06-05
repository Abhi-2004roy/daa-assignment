#include <stdio.h>
#include <stdlib.h>

#define MAX 10

int adj[MAX][MAX];
int status[MAX];
int queue[MAX];
int front = 0, rear = -1;
int n;

void enqueue(int x)
{
    queue[++rear] = x;
}

int dequeue()
{
    return queue[front++];
}

int isEmpty()
{
    return front > rear;
}

void bfs(int start)
{
    int i, node;
    for (i = 0; i < n; i++)
        status[i] = 1;
    enqueue(start);
    status[start] = 2;

    printf("BFS Traversal: ");

    while (!isEmpty())
    {
        node = dequeue();
        printf("%d ", node);
        status[node] = 3;

        for (i = 0; i < n; i++)
        {
            if (adj[node][i] == 1 && status[i] == 1)
            {
                enqueue(i);
                status[i] = 2;
            }
        }
    }
}

int main()
{
    int i, j, start;

    printf("Enter number of nodes: ");
    scanf("%d", &n);

    printf("Enter adjacency matrix:\n");
    for (i = 0; i < n; i++)
        for (j = 0; j < n; j++)
            scanf("%d", &adj[i][j]);

    printf("Enter starting node: ");
    scanf("%d", &start);

    bfs(start);

    return 0;
}
