using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Estacionamento.Infrastructure.Servicos;

/// <summary>
/// Inspeção local de erros do SQL Server usados para traduzir violações e
/// deadlocks em respostas de conflito. Não expõe a mensagem do banco ao
/// cliente; a mensagem é usada apenas para identificar o índice.
/// </summary>
internal static class ErrosSql
{
    private const int ViolacaoChavePrimariaOuUnicidade = 2627;
    private const int ViolacaoIndiceUnico = 2601;
    private const int ViolacaoChaveEstrangeira = 547;
    private const int Deadlock = 1205;

    public static bool EhViolacaoUnicidade(Exception excecao) =>
        EncontrarSql(excecao)?.Number is ViolacaoChavePrimariaOuUnicidade or ViolacaoIndiceUnico;

    public static bool EhViolacaoChaveEstrangeira(Exception excecao) =>
        EncontrarSql(excecao)?.Number == ViolacaoChaveEstrangeira;

    /// <summary>
    /// Indica que a operação foi escolhida como vítima de deadlock. O chamador
    /// deve desfazer a transação e responder com conflito, sem tentar de novo
    /// silenciosamente.
    /// </summary>
    public static bool EhDeadlock(Exception excecao) => EncontrarSql(excecao)?.Number == Deadlock;

    /// <summary>
    /// Indica se a violação de unicidade ocorreu em um índice cujo nome contém
    /// o trecho informado. A mensagem do SQL é inspecionada apenas localmente.
    /// </summary>
    public static bool ViolacaoUnicidadeEm(Exception excecao, string trechoIndice) =>
        EhViolacaoUnicidade(excecao) &&
        EncontrarSql(excecao)!.Message.Contains(trechoIndice, StringComparison.OrdinalIgnoreCase);

    private static SqlException? EncontrarSql(Exception? excecao)
    {
        while (excecao is not null)
        {
            if (excecao is SqlException sql)
            {
                return sql;
            }

            excecao = excecao.InnerException;
        }

        return null;
    }
}
